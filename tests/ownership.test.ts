import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserFacingError } from "@/lib/errors";

// Mock the persistence layer so we can assert on the exact queries the service builds.
const prediction = {
  findOne: vi.fn(),
  findOneAndUpdate: vi.fn(),
  updateOne: vi.fn(),
};
const vote = {
  findOne: vi.fn(),
  deleteOne: vi.fn(),
  updateOne: vi.fn(),
  countDocuments: vi.fn(),
};

vi.mock("@/lib/mongodb", () => ({ connectDB: vi.fn() }));
vi.mock("@/models/Prediction", () => ({ default: prediction }));
vi.mock("@/models/Vote", () => ({ default: vote }));

const { togglePublic, setAccuracy, votePrediction } = await import("@/services/user");

const ID = "64b7f0c2a1b2c3d4e5f60718"; // valid ObjectId
const OWNER = "owner-1";
const OTHER = "other-2";

/** Mimics Mongoose's chainable `.select().lean()` / `.lean()` query objects. */
const query = (value: unknown) => ({
  select: () => ({ lean: async () => value }),
  lean: async () => value,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("togglePublic", () => {
  it("scopes the lookup to the requesting user", async () => {
    prediction.findOne.mockReturnValue(query({ isPublic: false }));
    await togglePublic(ID, OWNER);
    expect(prediction.findOne).toHaveBeenCalledWith({ _id: ID, userId: OWNER });
    expect(prediction.updateOne).toHaveBeenCalledWith(
      { _id: ID, userId: OWNER },
      { $set: { isPublic: true } }
    );
  });

  it("returns 404 (and writes nothing) when someone else's prediction is targeted", async () => {
    prediction.findOne.mockReturnValue(query(null)); // owner filter matched nothing
    await expect(togglePublic(ID, OTHER)).rejects.toMatchObject({ status: 404 });
    expect(prediction.updateOne).not.toHaveBeenCalled();
  });

  it("rejects malformed ids before touching the database", async () => {
    await expect(togglePublic("not-an-id", OWNER)).rejects.toBeInstanceOf(UserFacingError);
    expect(prediction.findOne).not.toHaveBeenCalled();
  });
});

describe("setAccuracy", () => {
  it("only updates a prediction owned by the caller", async () => {
    prediction.findOneAndUpdate.mockReturnValue(query({ _id: ID }));
    await setAccuracy(ID, OWNER, true);
    expect(prediction.findOneAndUpdate.mock.calls[0][0]).toEqual({ _id: ID, userId: OWNER });
  });

  it("returns 404 when the caller doesn't own it", async () => {
    prediction.findOneAndUpdate.mockReturnValue(query(null));
    await expect(setAccuracy(ID, OTHER, true)).rejects.toMatchObject({ status: 404 });
  });
});

describe("votePrediction", () => {
  it("404s for predictions that don't exist or aren't public", async () => {
    prediction.findOne.mockReturnValue(query(null));
    await expect(votePrediction(ID, OTHER, "up")).rejects.toMatchObject({ status: 404 });
    expect(prediction.findOne).toHaveBeenCalledWith({ _id: ID, isPublic: true });
    expect(vote.updateOne).not.toHaveBeenCalled();
  });

  it("403s when voting on your own prediction", async () => {
    prediction.findOne.mockReturnValue(query({ userId: OWNER }));
    await expect(votePrediction(ID, OWNER, "up")).rejects.toMatchObject({ status: 403 });
    expect(vote.updateOne).not.toHaveBeenCalled();
  });

  it("adds a vote and recomputes counters from the Vote collection", async () => {
    prediction.findOne.mockReturnValue(query({ userId: OWNER }));
    vote.findOne.mockResolvedValue(null);
    vote.countDocuments.mockResolvedValueOnce(3).mockResolvedValueOnce(1);

    const res = await votePrediction(ID, OTHER, "up");

    expect(res).toEqual({ action: "added", upvotes: 3, downvotes: 1 });
    expect(prediction.updateOne).toHaveBeenCalledWith(
      { _id: ID },
      { $set: { upvotes: 3, downvotes: 1 } }
    );
  });

  it("toggles off when the same vote is cast twice", async () => {
    prediction.findOne.mockReturnValue(query({ userId: OWNER }));
    vote.findOne.mockResolvedValue({ _id: "v1", type: "up" });
    vote.countDocuments.mockResolvedValue(0);

    const res = await votePrediction(ID, OTHER, "up");

    expect(res.action).toBe("removed");
    expect(vote.deleteOne).toHaveBeenCalledWith({ _id: "v1" });
  });

  it("changes direction when the opposite vote is cast", async () => {
    prediction.findOne.mockReturnValue(query({ userId: OWNER }));
    vote.findOne.mockResolvedValue({ _id: "v1", type: "down" });
    vote.countDocuments.mockResolvedValue(0);

    const res = await votePrediction(ID, OTHER, "up");

    expect(res.action).toBe("changed");
    expect(vote.updateOne).toHaveBeenCalledWith(
      { predictionId: ID, userId: OTHER },
      { $set: { type: "up" } },
      { upsert: true }
    );
  });
});
