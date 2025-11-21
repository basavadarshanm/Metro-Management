const express = require('express');
const router = express.Router();
const Smartcard = require('../models/smartcard');
const Passenger = require('../models/passenger');

router.get('/', (req, res) => {
  res.render('recharge/index', { message: null, error: null });
});

router.post('/', async (req, res, next) => {
  try {
    const { mobile, card_id, amount } = req.body;
    
    // Validation
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Please enter a valid amount greater than 0' 
      });
    }
    
    const rechargeAmount = parseFloat(amount);
    
    if (rechargeAmount < 10) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Minimum recharge amount is ₹10' 
      });
    }
    
    if (rechargeAmount > 10000) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Maximum recharge amount is ₹10,000 per transaction' 
      });
    }
    
    if (!mobile && !card_id) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Please provide either mobile number or card number' 
      });
    }
    
    // Validate mobile format if provided
    if (mobile && !/^[0-9]{10}$/.test(mobile)) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Mobile number must be exactly 10 digits' 
      });
    }
    
    let card = null;
    if (card_id) {
      card = await Smartcard.findByCardID(card_id);
    } else if (mobile) {
      const p = await Passenger.findByMobile(mobile);
      if (p) {
        const cards = await Smartcard.findByPassenger(p.Passenger_ID);
        card = cards[0];
      }
    }
    
    if (!card) {
      return res.render('recharge/index', { 
        message: null, 
        error: 'Smartcard not found. Please check your card number or mobile number.' 
      });
    }
    
    await Smartcard.addBalanceByCardId(card.Card_ID, rechargeAmount);
    const updated = await Smartcard.findByCardID(card.Card_ID);
    
    res.render('recharge/index', { 
      message: `Recharge successful! ₹${rechargeAmount.toFixed(2)} has been added. New balance: ₹${parseFloat(updated.Balance).toFixed(2)}`, 
      error: null 
    });
  } catch (err) { 
    console.error('Recharge error:', err);
    res.render('recharge/index', { 
      message: null, 
      error: 'An error occurred during recharge. Please try again.' 
    });
  }
});

module.exports = router;
