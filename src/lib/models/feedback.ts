import { ObjectId, Collection, Filter, Document } from "mongodb";
import { getDatabase } from "@/lib/db/mongodb";
import { Feedback } from "@/types/feedback";

export interface FeedbackDocument extends Omit<Feedback, '_id'> {
  _id?: ObjectId;
}

let feedbackCollection: Collection<FeedbackDocument> | null = null;

async function getFeedbackCollection(): Promise<Collection<FeedbackDocument>> {
  if (!feedbackCollection) {
    const db = await getDatabase();
    feedbackCollection = db.collection<FeedbackDocument>("feedback");
    
    // Create indexes for efficient querying
    await feedbackCollection.createIndex({ userId: 1 });
    await feedbackCollection.createIndex({ type: 1 });
    await feedbackCollection.createIndex({ status: 1 });
    await feedbackCollection.createIndex({ priority: 1 });
    await feedbackCollection.createIndex({ createdAt: -1 });
    await feedbackCollection.createIndex({ status: 1, createdAt: -1 });
    await feedbackCollection.createIndex({ type: 1, status: 1 });
  }
  return feedbackCollection;
}

export const FeedbackModel = {
  async create(data: Omit<FeedbackDocument, '_id' | 'createdAt' | 'updatedAt'>) {
    const collection = await getFeedbackCollection();
    const now = new Date();
    const result = await collection.insertOne({
      ...data,
      createdAt: now,
      updatedAt: now,
    } as FeedbackDocument);
    return { _id: result.insertedId, ...data, createdAt: now, updatedAt: now };
  },

  find(query: Filter<FeedbackDocument> = {}) {
    return {
      async toArray() {
        const collection = await getFeedbackCollection();
        return collection.find(query).toArray();
      },
      sort(sortSpec: { [key: string]: 1 | -1 }) {
        return {
          async toArray() {
            const collection = await getFeedbackCollection();
            return collection.find(query).sort(sortSpec).toArray();
          },
          limit(limitNum: number) {
            return {
              async toArray() {
                const collection = await getFeedbackCollection();
                return collection.find(query).sort(sortSpec).limit(limitNum).toArray();
              },
              skip(skipNum: number) {
                return {
                  async toArray() {
                    const collection = await getFeedbackCollection();
                    return collection.find(query).sort(sortSpec).limit(limitNum).skip(skipNum).toArray();
                  },
                  async lean() {
                    const collection = await getFeedbackCollection();
                    return collection.find(query).sort(sortSpec).limit(limitNum).skip(skipNum).toArray();
                  }
                };
              }
            };
          }
        };
      },
      select(fields: string) {
        return {
          async toArray() {
            const collection = await getFeedbackCollection();
            const projection: { [key: string]: 1 } = {};
            fields.split(' ').forEach(field => {
              projection[field] = 1;
            });
            return collection.find(query).project(projection).toArray();
          }
        };
      }
    };
  },

  async findById(id: string) {
    const collection = await getFeedbackCollection();
    return collection.findOne({ _id: new ObjectId(id) } as Filter<FeedbackDocument>);
  },

  async findByIdAndUpdate(id: string, update: Partial<FeedbackDocument>, options: { new?: boolean } = {}) {
    const collection = await getFeedbackCollection();
    const updateDoc = {
      $set: {
        ...update,
        updatedAt: new Date(),
      },
    };
    
    if (options.new) {
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) } as Filter<FeedbackDocument>,
        updateDoc,
        { returnDocument: "after" }
      );
      return result;
    } else {
      await collection.updateOne({ _id: new ObjectId(id) } as Filter<FeedbackDocument>, updateDoc);
      return collection.findOne({ _id: new ObjectId(id) } as Filter<FeedbackDocument>);
    }
  },

  async countDocuments(query: Filter<FeedbackDocument> = {}) {
    const collection = await getFeedbackCollection();
    return collection.countDocuments(query);
  },

  async aggregate(pipeline: Document[]) {
    const collection = await getFeedbackCollection();
    return collection.aggregate(pipeline).toArray();
  },
};
