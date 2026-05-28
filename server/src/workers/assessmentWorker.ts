import { Worker, Job } from 'bullmq';
import { QUEUE_NAME } from '../lib/queue';
import { getIO } from '../lib/socketIO';
import { Assignment } from '../models/Assignment';
import { GeneratedPaper } from '../models/GeneratedPaper';
import { generateAssessment } from '../services/geminiService';

interface AssessmentJobData {
  assignmentId: string;
}

async function processAssessmentJob(job: Job<AssessmentJobData>): Promise<string> {
  const { assignmentId } = job.data;
  const io = getIO();
  const room = `assignment:${assignmentId}`;

  const emitProgress = (progress: number, message: string) => {
    try { job.updateProgress(progress); } catch { /* ignore */ }
    io.to(room).emit('generation:progress', { progress, message });
  };

  try {
    emitProgress(10, 'Fetching assignment details...');

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      throw new Error(`Assignment not found: ${assignmentId}`);
    }

    assignment.status = 'processing';
    await assignment.save();

    emitProgress(25, 'Preparing AI prompt from your material...');

    emitProgress(45, 'Calling AI model — this may take 15-30 seconds...');

    const generatedContent = await generateAssessment(
      assignment.extractedText,
      assignment.questionConfigs,
      assignment.additionalInstructions
    );

    emitProgress(80, 'Structuring question paper...');

    const paper = await GeneratedPaper.create({
      assignmentId: assignment._id,
      generatedContent,
    });

    assignment.status = 'completed';
    await assignment.save();

    emitProgress(100, 'Assessment generated successfully!');

    // Brief pause before completion event so UI can show 100%
    await new Promise((resolve) => setTimeout(resolve, 600));

    io.to(room).emit('generation:completed', {
      paperId: paper._id.toString(),
      assignmentId,
    });

    return paper._id.toString();
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Generation failed unexpectedly';

    await Assignment.findByIdAndUpdate(assignmentId, { status: 'failed' });

    io.to(room).emit('generation:failed', {
      error: message,
      assignmentId,
    });

    throw error;
  }
}

export function startWorker(): void {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  const isTLS = redisUrl.startsWith('rediss://');
  const u = new URL(redisUrl);
  const connection = {
    host: u.hostname,
    port: Number(u.port) || (isTLS ? 6380 : 6379),
    ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
    ...(isTLS ? { tls: { rejectUnauthorized: false } } : {}),
    maxRetriesPerRequest: null as null,
    enableReadyCheck: false,
    connectTimeout: 10000,
  };

  const worker = new Worker<AssessmentJobData>(
    QUEUE_NAME,
    processAssessmentJob,
    {
      connection,
      concurrency: 2,
    }
  );

  worker.on('completed', (job, result) => {
    console.log(`✅ Job ${job.id} completed. Paper: ${result}`);
  });

  worker.on('failed', (job, err) => {
    console.error(`❌ Job ${job?.id} failed: ${err.message}`);
  });

  worker.on('error', (err) => {
    console.error('Worker error:', err.message);
  });

  console.log('🔄 Assessment worker started');
}
