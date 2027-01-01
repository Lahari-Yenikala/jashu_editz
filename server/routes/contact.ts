import { Router } from 'express';
import { db } from '../database/index.js';
import { contactEnquiries } from '../database/schema.js';
import { contactEnquirySchema } from '../../shared/schemas/index.js';
import { contactLimiter } from '../middleware/security.js';

const router = Router();

router.post('/', contactLimiter, async (req, res, next) => {
  try {
    const parsed = contactEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.errors[0]?.message || 'Invalid contact form data' });
      return;
    }

    const [created] = await db
      .insert(contactEnquiries)
      .values({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: 'new',
      })
      .returning();

    res.status(201).json({
      message: 'Your enquiry has been submitted. Our team will reach out shortly.',
      enquiry: created,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
