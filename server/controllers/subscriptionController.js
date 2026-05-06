import Stripe from 'stripe';
import User from '../models/User.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (req, res, next) => {
  try {
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: {
            name: 'Magyar Dream Premium',
            description: 'Accesso completo a tutte le funzionalità Premium',
          },
          unit_amount: 499,
        },
        quantity: 1,
      }],
      success_url: `${clientUrl}/premium/successo?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/premium`,
      metadata: {
        userId: req.user._id.toString(),
      },
    });
    res.json({ url: session.url });
  } catch (err) { next(err); }
};

export const verifySession = async (req, res, next) => {
  try {
    const { session_id } = req.query;
    if (!session_id) return res.status(400).json({ message: 'session_id mancante' });

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: 'Pagamento non completato' });
    }

    if (session.metadata.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Non autorizzato' });
    }

    await User.findByIdAndUpdate(session.metadata.userId, {
      isPremium: true,
      premiumSince: new Date(),
    });

    res.json({ success: true });
  } catch (err) { next(err); }
};

export const upgrade = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isPremium: true, premiumSince: new Date() },
      { new: true }
    );
    res.json({
      message: 'Abbonamento Premium attivato con successo!',
      user: { id: user._id, isPremium: user.isPremium, premiumSince: user.premiumSince },
    });
  } catch (err) { next(err); }
};

export const cancel = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isPremium: false });
    res.json({ message: 'Abbonamento cancellato.' });
  } catch (err) { next(err); }
};
