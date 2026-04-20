import { Request, Response, NextFunction } from 'express';
import { sendMessage, ChatMessage } from './chat.service';

export async function chat(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { message, history = [] } = req.body as { message: string; history: ChatMessage[] };
    const reply = await sendMessage(message, history);
    res.json({ reply });
  } catch (err) {
    next(err);
  }
}
