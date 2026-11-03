/**
 * Responsive, modern HTML email templates for Saajavii Store.
 */

const baseEmailStyle = `
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  background-color: #f7f7f7;
  color: #1a1a1a;
  margin: 0;
  padding: 40px 10px;
`;

const containerStyle = `
  max-width: 600px;
  margin: 0 auto;
  background-color: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  border: 1px solid #eaeaea;
`;

const headerStyle = `
  background-color: #000000;
  color: #ffffff;
  padding: 24px;
  text-align: center;
  letter-spacing: 2px;
`;

const contentStyle = `
  padding: 32px 28px;
  line-height: 1.6;
`;

const buttonStyle = `
  display: inline-block;
  background-color: #000000;
  color: #ffffff !important;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  padding: 14px 28px;
  border-radius: 6px;
  margin-top: 20px;
  letter-spacing: 1px;
  text-transform: uppercase;
`;

const footerStyle = `
  background-color: #fcfcfc;
  border-top: 1px solid #eaeaea;
  padding: 20px;
  text-align: center;
  font-size: 12px;
  color: #888888;
`;

const getClientUrl = () => process.env.CLIENT_URL || 'http://localhost:5173';

/**
 * 1. Welcome Email Template
 */
export const welcomeTemplate = (name) => {
  const clientUrl = getClientUrl();
  return `
    <div style="${baseEmailStyle}">
      <div style="${containerStyle}">
        <div style="${headerStyle}">
          <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">SAAJAVIII STORE</h2>
        </div>
        <div style="${contentStyle}">
          <h3 style="font-size: 20px; margin-top: 0;">Welcome to Saajaviii, ${name}!</h3>
          <p>Thank you for creating an account with us. We're thrilled to have you join our community.</p>
          <p>Explore our exclusive collections and enjoy a seamless luxury shopping experience.</p>
          <div style="text-align: center;">
            <a href="${clientUrl}" style="${buttonStyle}">Start Shopping</a>
          </div>
        </div>
        <div style="${footerStyle}">
          <p style="margin: 0;">© ${new Date().getFullYear()} Saajaviii Store. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};

/**
 * 2. Password Reset Email Template
 */
export const resetPasswordTemplate = (name, resetUrl) => {
  return `
    <div style="${baseEmailStyle}">
      <div style="${containerStyle}">
        <div style="${headerStyle}">
          <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">SAAJAVIII STORE</h2>
        </div>
        <div style="${contentStyle}">
          <h3 style="font-size: 20px; margin-top: 0;">Password Reset Request</h3>
          <p>Hello ${name},</p>
          <p>You recently requested to reset your password for your Saajaviii Store account. Click the button below to reset it. This link is valid for <strong>15 minutes</strong>.</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" style="${buttonStyle}">Reset Password</a>
          </div>
          <p style="margin-top: 30px; font-size: 13px; color: #666;">
            If the button above does not work, copy and paste this URL into your browser:<br/>
            <a href="${resetUrl}" style="color: #000; word-break: break-all;">${resetUrl}</a>
          </p>
          <p style="font-size: 12px; color: #999; margin-top: 20px;">
            If you did not request a password reset, please ignore this email or contact support. Your password will remain unchanged.
          </p>
        </div>
        <div style="${footerStyle}">
          <p style="margin: 0;">© ${new Date().getFullYear()} Saajaviii Store. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};

/**
 * 3. Order Confirmation Email Template
 */
export const orderConfirmationTemplate = (order) => {
  const itemsHtml = (order.products || [])
    .map((item) => {
      const title = item.productId?.title || item.title || 'Product';
      const qty = item.quantity || 1;
      const price = item.productId?.price || item.price || 0;
      return `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${title} (x${qty})</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">₹${(price * qty).toLocaleString()}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <div style="${baseEmailStyle}">
      <div style="${containerStyle}">
        <div style="${headerStyle}">
          <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">SAAJAVIII STORE</h2>
        </div>
        <div style="${contentStyle}">
          <h3 style="font-size: 20px; margin-top: 0; color: #16a34a;">Thank You for Your Order!</h3>
          <p>Hello ${order.customerName},</p>
          <p>We've received your order <strong>#${order._id}</strong> and are getting it ready for shipment.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
            <thead>
              <tr style="border-bottom: 2px solid #ddd; text-align: left;">
                <th style="padding-bottom: 8px;">Item</th>
                <th style="padding-bottom: 8px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td style="padding: 14px 0; font-weight: bold;">Grand Total</td>
                <td style="padding: 14px 0; font-weight: bold; text-align: right; font-size: 16px;">₹${(order.totalAmount || 0).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div style="background-color: #f9f9f9; padding: 16px; border-radius: 8px; font-size: 13px; margin-top: 15px;">
            <strong>Shipping Address:</strong><br/>
            ${order.shippingAddress}
            ${order.customerPhone ? `<br/><br/><strong>Contact Mobile:</strong> +91 ${order.customerPhone}` : ''}
          </div>
        </div>
        <div style="${footerStyle}">
          <p style="margin: 0;">© ${new Date().getFullYear()} Saajaviii Store. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};

/**
 * 4. Order Status Update Email Template
 */
export const orderStatusTemplate = (order, newStatus) => {
  const accountUrl = `${getClientUrl()}/account`;
  return `
    <div style="${baseEmailStyle}">
      <div style="${containerStyle}">
        <div style="${headerStyle}">
          <h2 style="margin: 0; font-size: 20px; text-transform: uppercase;">SAAJAVIII STORE</h2>
        </div>
        <div style="${contentStyle}">
          <h3 style="font-size: 20px; margin-top: 0;">Order Status Update</h3>
          <p>Hello ${order.customerName},</p>
          <p>Your order <strong>#${order._id}</strong> has been updated to:</p>
          <div style="display: inline-block; background-color: #000; color: #fff; padding: 6px 14px; border-radius: 4px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; margin: 10px 0;">
            ${newStatus}
          </div>
          <p style="margin-top: 20px;">We're tracking your package to make sure it reaches you smoothly.</p>
          <div style="text-align: center;">
            <a href="${accountUrl}" style="${buttonStyle}">View Order Details</a>
          </div>
        </div>
        <div style="${footerStyle}">
          <p style="margin: 0;">© ${new Date().getFullYear()} Saajaviii Store. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
};
