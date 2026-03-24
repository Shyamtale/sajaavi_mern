const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password',
  },
});

const sendOrderConfirmationEmail = async (order) => {
  console.log('--- ATTEMPTING ORDER CONFIRMATION EMAIL ---');
  const mailOptions = {
    from: `"Saajaviii" <${process.env.EMAIL_USER}>`,
    to: order.customerEmail,
    subject: `Order Confirmed - #${order._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; border: 1px solid #eee;">
        <div style="background-color: #1a1a1a; padding: 40px; text-align: center;">
          <h1 style="color: #fff; margin: 0; letter-spacing: 4px; text-transform: uppercase;">SAAJAVIII</h1>
          <p style="color: #c9a86a; margin-top: 10px; text-transform: uppercase; font-size: 12px; letter-spacing: 2px;">Premium Jewelry</p>
        </div>
        <div style="padding: 40px; line-height: 1.6;">
          <h2 style="color: #1a1a1a; text-transform: uppercase; border-bottom: 2px solid #c9a86a; padding-bottom: 10px;">Order Confirmation</h2>
          <p>Hello ${order.customerName},</p>
          <p>Thank you for choosing Saajaviii. Your order has been successfully placed and is now being processed by our artisans.</p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Order ID:</strong> #${order._id.toString().toUpperCase()}</p>
            <p style="margin: 5px 0 0 0;"><strong>Total Amount:</strong> ₹${order.totalAmount.toLocaleString('en-IN')}</p>
          </div>

          <h3 style="color: #1a1a1a; text-transform: uppercase; font-size: 14px;">Shipping To:</h3>
          <p style="background-color: #fefefe; padding: 10px; border: 1px dashed #ddd; font-style: italic;">
            ${order.shippingAddress}
          </p>

          <p style="margin-top: 40px;">You can track your order status by logging into your account at any time.</p>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #777; text-align: center;">
            <p>&copy; 2026 Saajaviii. All Rights Reserved.</p>
            <p>If you have any questions, reply to this email or visit our website.</p>
          </div>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email Success! ID:', info.messageId);
    console.log('Recipient:', order.customerEmail);
  } catch (error) {
    console.error('❌ EMAIL ENGINE FAILURE:', error.message);
    if (error.message.includes('Invalid login') || error.message.includes('535')) {
      console.error('‼️ DIAGNOSIS: The password "sow123@@" was rejected by Google. You MUST generate a 16-character App Password.');
    }
  }
};

const sendStatusUpdateEmail = async (order) => {
  console.log(`--- ATTEMPTING STATUS EMAIL: ${order.status} ---`);
  const statusMessage = order.status === 'Shipped' 
    ? "Great news! Your jewelry has been carefully packed and is now on its way to you."
    : "Your Saajaviii order has been successfully delivered. We hope it adds a touch of brilliance to your collection!";

  const mailOptions = {
    from: `"Saajaviii" <${process.env.EMAIL_USER}>`,
    to: order.customerEmail,
    subject: `Order Update: ${order.status} - #${order._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; border: 1px solid #eee;">
        <div style="background-color: #1a1a1a; padding: 40px; text-align: center;">
          <h1 style="color: #fff; margin: 0; letter-spacing: 4px; text-transform: uppercase;">SAAJAVIII</h1>
        </div>
        <div style="padding: 40px; line-height: 1.6;">
          <h2 style="color: #1a1a1a; text-transform: uppercase; border-bottom: 2px solid #c9a86a; padding-bottom: 10px;">Your order is ${order.status}!</h2>
          <p>Hello ${order.customerName},</p>
          <p>${statusMessage}</p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0;"><strong>Order ID:</strong> #${order._id.toString().toUpperCase()}</p>
            <p style="margin: 5px 0 0 0;"><strong>Current Status:</strong> <span style="color: #c9a86a; font-weight: bold; text-transform: uppercase;">${order.status}</span></p>
          </div>

          <p style="margin-top: 40px;">Thank you for your patience and for shopping with Saajaviii.</p>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #777; text-align: center;">
            <p>&copy; 2026 Saajaviii. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Status Email Success! ID:', info.messageId);
  } catch (error) {
    console.error('❌ EMAIL STATUS FAILURE:', error.message);
  }
};

module.exports = { sendOrderConfirmationEmail, sendStatusUpdateEmail };
