const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Task = require('../models/Task');

let mongoServer;

beforeAll(async () => {
  // Spin up an in-memory MongoDB instance
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  // Close any existing default mongoose connections if open
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  // Connect Mongoose to the in-memory database
  await mongoose.connect(uri);
});

afterAll(async () => {
  // Disconnect Mongoose and stop the in-memory server
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Clean all tasks before each test to ensure test isolation
  await Task.deleteMany({});
});

describe('POST /tasks', () => {
  it('should successfully save a task to the database and return it', async () => {
    const payload = { title: 'Learn Docker & CI/CD' };
    
    const response = await request(app)
      .post('/tasks')
      .send(payload)
      .expect(201);
      
    // Assert response content
    expect(response.body).toHaveProperty('_id');
    expect(response.body.title).toBe('Learn Docker & CI/CD');
    expect(response.body.completed).toBe(false);
    
    // Verify record exists in database
    const dbTask = await Task.findById(response.body._id);
    expect(dbTask).toBeTruthy();
    expect(dbTask.title).toBe('Learn Docker & CI/CD');
    expect(dbTask.completed).toBe(false);
  });

  it('should return 400 Bad Request if title is missing or empty', async () => {
    const payload = { title: '   ' };
    
    const response = await request(app)
      .post('/tasks')
      .send(payload)
      .expect(400);
      
    expect(response.body).toHaveProperty('error');
    expect(response.body.error).toContain('required');
    
    // Verify no task was written to the database
    const count = await Task.countDocuments();
    expect(count).toBe(0);
  });
});
