import { Resend } from "resend";
import { env } from "../config/env.js";
import { inr } from "../utils/http.js";

const resend = env.resendKey ? new Resend(env.resendKey) : null;

const brand = {
  brown: "#8c3d20",
  darkBrown: "#2b1a10",
  cream: "#fdf9e4",
  beige: "#ebd8c1",
  yellow: "#ffd02b",
  green: "#123b14",
  red: "#b42318",
  lightRed: "#fef3f2",
  gray: "#6b7280",
  border: "#eee8df",
};

const esc = (s = "") =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );

const clientUrl = () => env.clientUrls[0];

const money = (value) => inr(value || 0);

const safeName = (name = "") =>
  esc(String(name).trim().split(/\s+/)[0] || "Customer");

// --------------------------------------------------
// EMAIL SENDER
// --------------------------------------------------

export async function sendEmail({ to, subject, html }) {
  if (!to) return false;

  if (!resend) {
    console.warn(
      `[email] RESEND_API_KEY not set - skipped "${subject}" to ${to}`,
    );
    return false;
  }

  try {
    const { error } = await resend.emails.send({
      from: env.emailFrom,
      to,
      subject,
      html,
    });

    if (error) throw new Error(error.message);

    console.log(`[email] sent "${subject}" -> ${to}`);

    return true;
  } catch (e) {
    console.error(`[email] failed "${subject}" -> ${to}: ${e.message}`);

    return false;
  }
}

// --------------------------------------------------
// PROFESSIONAL EMAIL LAYOUT
// --------------------------------------------------

const layout = (title, body, badge = "MS PUNJABI DRY FRUITS") =>
  `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
</head>

<body style="margin:0;padding:0;background:#f4efe6;font-family:Arial,Helvetica,sans-serif;color:#2b1a10;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4efe6;">
<tr>
<td align="center" style="padding:35px 12px;">

<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"
style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;">

<!-- HEADER -->

<tr>
<td style="background:${brand.beige};padding:25px 30px;text-align:center;">

<div style="font-family:Georgia,serif;font-size:27px;font-weight:bold;color:${brand.green};">
MS Punjabi <span style="color:${brand.brown};">Dry Fruits</span>
</div>

<div style="font-size:11px;letter-spacing:2px;color:${brand.darkBrown};margin-top:7px;">
PREMIUM DRY FRUITS, NUTS &amp; HEALTHY SNACKS
</div>

</td>
</tr>

<!-- CONTENT -->

<tr>
<td style="padding:32px 30px;">

<div style="display:inline-block;background:${brand.cream};color:${brand.brown};font-size:10px;font-weight:bold;letter-spacing:1px;padding:7px 12px;border-radius:20px;margin-bottom:15px;">
${badge}
</div>

<h1 style="font-family:Georgia,serif;font-size:26px;line-height:1.3;margin:0 0 20px;color:${brand.green};">
${esc(title)}
</h1>

${body}

</td>
</tr>

<!-- FOOTER -->

<tr>
<td style="background:${brand.cream};padding:22px 30px;text-align:center;">

<div style="font-family:Georgia,serif;font-size:17px;font-weight:bold;color:${brand.green};">
MS Punjabi Dry Fruits
</div>

<p style="font-size:12px;line-height:1.7;color:#6b5a4a;margin:8px 0;">
Premium quality dry fruits, nuts and healthy snacks.
</p>

<p style="font-size:11px;color:#8a7a6a;margin:0;">
This is an automated notification from MS Punjabi Dry Fruits.
</p>

</td>
</tr>

</table>

</td>
</tr>
</table>

</body>
</html>`;

// --------------------------------------------------
// BUTTON
// --------------------------------------------------

const button = (href, label, primary = true) =>
  `<a href="${esc(href)}"
  style="display:inline-block;margin:8px 8px 8px 0;padding:13px 23px;border-radius:25px;text-decoration:none;font-weight:bold;font-size:13px;
  ${
    primary
      ? `background:${brand.yellow};color:${brand.darkBrown};`
      : `border:1px solid ${brand.brown};color:${brand.brown};`
  }">
  ${esc(label)}
  </a>`;

// --------------------------------------------------
// REUSABLE EMAIL COMPONENTS
// --------------------------------------------------

const infoCard = (content, background = brand.cream) =>
  `<div style="background:${background};padding:16px 18px;border-radius:9px;margin:18px 0;font-size:14px;line-height:1.9;">
  ${content}
  </div>`;

const sectionTitle = (title) =>
  `<h3 style="font-size:15px;color:${brand.green};margin:25px 0 12px;">
  ${esc(title)}
  </h3>`;

const detailRow = (label, value) =>
  `<tr>
  <td style="padding:9px 0;border-bottom:1px solid ${brand.border};color:${brand.gray};font-size:13px;">
  ${esc(label)}
  </td>
  <td align="right" style="padding:9px 0;border-bottom:1px solid ${brand.border};font-size:13px;font-weight:bold;color:${brand.darkBrown};">
  ${value}
  </td>
  </tr>`;

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const addressBlock = (a = {}) =>
  `${esc(a.name)}<br>
  ${esc(a.line1)}${a.line2 ? `, ${esc(a.line2)}` : ""}<br>
  ${esc(a.city)}, ${esc(a.state)} - ${esc(a.pincode)}<br>
  Phone: ${esc(a.phone)}`;

// --------------------------------------------------
// ORDER TABLE
// --------------------------------------------------

function orderTable(o) {
  const rows = (o.items || [])
    .map(
      (i) =>
        `<tr>
        <td style="padding:12px 0;border-bottom:1px solid ${brand.border};font-size:13px;">
        <strong>${esc(i.name)}</strong><br>
        <span style="color:${brand.gray};font-size:11px;">
        ${esc(i.weight)} × ${i.quantity}
        </span>
        </td>

        <td align="right" style="padding:12px 0;border-bottom:1px solid ${brand.border};font-size:13px;font-weight:bold;">
        ${money(i.lineTotal)}
        </td>
        </tr>`,
    )
    .join("");

  return `
  <table width="100%" cellpadding="0" cellspacing="0"
  style="font-size:13px;border-collapse:collapse;">

  ${rows}

  <tr>
  <td colspan="2" style="padding-top:15px;">

  <table width="100%" cellpadding="0" cellspacing="0"
  style="font-size:13px;border-collapse:collapse;">

  ${detailRow("Subtotal", money(o.subtotal))}

  ${
    o.discount
      ? detailRow(
          `Discount (${esc(o.coupon?.code || "")})`,
          `- ${money(o.discount)}`,
        )
      : ""
  }

  ${detailRow("Delivery", o.deliveryCharge ? money(o.deliveryCharge) : "Free")}

  ${o.tax ? detailRow("Tax", money(o.tax)) : ""}

  <tr>
  <td style="padding-top:15px;font-weight:bold;font-size:16px;color:${brand.green};">
  Total
  </td>
  <td align="right" style="padding-top:15px;font-weight:bold;font-size:18px;color:${brand.green};">
  ${money(o.grandTotal)}
  </td>
  </tr>

  </table>
  </td>
  </tr>
  </table>`;
}

// --------------------------------------------------
// EMAIL TEMPLATES
// --------------------------------------------------

export const emails = {
  // ================================================
  // CUSTOMER WELCOME + ADMIN NEW CUSTOMER
  // ================================================

  welcome: async (user) => {
    const results = await Promise.all([
      // Customer welcome email
      sendEmail({
        to: user.email,
        subject: "Welcome to MS Punjabi Dry Fruits!",
        html: layout(
          `Welcome, ${safeName(user.name)}!`,
          `
          <p style="font-size:14px;line-height:1.8;">
          Thank you for joining MS Punjabi Dry Fruits!
          Your account has been successfully created.
          </p>

          ${infoCard(`
          <strong>We're happy to have you!</strong><br>
          Discover premium almonds, cashews, seeds and more.
          Enjoy free delivery on orders above Rs. 300.
          `)}

          <p style="font-size:14px;">Start exploring our collection today.</p>

          ${button(clientUrl() + "/products", "Explore Products")}
          `,
          "WELCOME",
        ),
      }),

      // ADMIN: New customer notification
      emails.adminNewCustomer(user),
    ]);

    return results.every(Boolean);
  },

  // ================================================
  // ADMIN: NEW CUSTOMER REGISTRATION
  // ================================================

  adminNewCustomer: (user) =>
    sendEmail({
      to: env.adminEmail,
      subject: `New Customer Registered - ${user.name || user.email}`,
      html: layout(
        "New Customer Registration",
        `
        <p style="font-size:14px;line-height:1.8;">
        Great news! A new customer has successfully registered
        on your MS Punjabi Dry Fruits website.
        </p>

        ${infoCard(`
        <div style="font-size:11px;color:${brand.gray};font-weight:bold;letter-spacing:1px;">
        NEW CUSTOMER
        </div>

        <div style="font-size:20px;font-weight:bold;color:${brand.green};margin:8px 0;">
        ${esc(user.name || "Customer")}
        </div>

        <div style="font-size:13px;line-height:2;">
        <strong>Email:</strong> ${esc(user.email)}<br>
        ${user.phone ? `<strong>Phone:</strong> ${esc(user.phone)}<br>` : ""}
        <strong>Registration:</strong> ${user.createdAt ? fmtDate(user.createdAt) : fmtDate(new Date())}
        </div>
        `)}

        ${sectionTitle("Registration Details")}

        <table width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Customer Name", esc(user.name || "N/A"))}
        ${detailRow("Email Address", esc(user.email || "N/A"))}
        ${detailRow("Customer ID", esc(user._id || "N/A"))}
        </table>

        <p style="font-size:13px;color:${brand.gray};margin-top:20px;">
        A new customer has joined your store. You can review
        customer information from your admin dashboard.
        </p>

        ${button(clientUrl() + "/admin", "Open Admin Dashboard")}
        `,
        "ADMIN NOTIFICATION",
      ),
    }),

  // ================================================
  // CUSTOMER: PASSWORD RESET
  // ================================================

  passwordReset: (user, token) => {
    const resetUrl = `${clientUrl()}/reset-password/${encodeURIComponent(token)}`;

    return sendEmail({
      to: user.email,
      subject: "Reset your MS Punjabi Dry Fruits password",
      html: layout(
        "Reset Your Password",
        `
        <p>Hi ${safeName(user.name)},</p>

        <p style="font-size:14px;line-height:1.8;">
        We received a request to reset your account password.
        Click the button below to create a new password.
        </p>

        ${infoCard(`
        This password reset link will expire in <strong>15 minutes</strong>.
        `)}

        ${button(resetUrl, "Reset Password")}

        <p style="font-size:12px;color:${brand.gray};word-break:break-all;">
        If the button does not work, copy this link:<br>
        ${esc(resetUrl)}
        </p>

        <p style="font-size:13px;color:${brand.gray};">
        If you did not request a password reset, you can safely ignore this email.
        </p>
        `,
        "ACCOUNT SECURITY",
      ),
    });
  },

  // ================================================
  // CUSTOMER: ORDER CONFIRMATION
  // ================================================

  orderConfirmation: (o) =>
    sendEmail({
      to: o.customer.email,
      subject: `Order Confirmed - ${o.orderNumber}`,
      html: layout(
        "Your Order Is Confirmed!",
        `
        <p>Hi ${esc(o.customer.name)}, thank you for shopping with us!</p>

        ${infoCard(`
        <strong>Order Number:</strong> ${esc(o.orderNumber)}<br>
        <strong>Payment:</strong> ${esc(o.paymentMethod)}<br>
        <strong>Estimated Delivery:</strong>
        ${o.estimatedDelivery ? fmtDate(o.estimatedDelivery) : "Within 3-7 days"}
        `)}

        ${sectionTitle("Your Order Items")}

        ${orderTable(o)}

        ${sectionTitle("Shipping Address")}

        <p style="font-size:13px;line-height:1.8;">
        ${addressBlock(o.shippingAddress)}
        </p>

        ${button(
          `${clientUrl()}/account/orders/${encodeURIComponent(o.orderNumber)}`,
          "Track Your Order",
        )}

        ${button(clientUrl() + "/products", "Continue Shopping", false)}
        `,
        "ORDER CONFIRMATION",
      ),
    }),

  // ================================================
  // CUSTOMER: PAYMENT CONFIRMATION
  // ================================================

  paymentConfirmation: (o) =>
    sendEmail({
      to: o.customer.email,
      subject: `Payment Received - ${o.orderNumber}`,
      html: layout(
        "Payment Received Successfully",
        `
        <p>Hi ${esc(o.customer.name)},</p>

        <p>Your payment has been received successfully.</p>

        ${infoCard(`
        <div style="font-size:12px;color:${brand.gray};">AMOUNT PAID</div>
        <div style="font-size:25px;font-weight:bold;color:${brand.green};margin:8px 0;">
        ${money(o.grandTotal)}
        </div>
        <strong>Order:</strong> ${esc(o.orderNumber)}<br>
        <strong>Payment ID:</strong> ${esc(o.payment?.razorpayPaymentId || "N/A")}
        `)}

        ${button(
          `${clientUrl()}/account/orders/${encodeURIComponent(o.orderNumber)}`,
          "View Your Order",
        )}
        `,
        "PAYMENT CONFIRMATION",
      ),
    }),

  // ================================================
  // CUSTOMER: ORDER STATUS
  // ================================================

  orderStatus: (o) => {
    const copy = {
      Confirmed: ["Order Confirmed", "Your order has been confirmed."],
      Processing: [
        "Order Is Being Processed",
        "We are packing your order with care.",
      ],
      Shipped: ["Your Order Has Been Shipped", "Your order is on its way."],
      "Out for Delivery": [
        "Out for Delivery",
        "Your order will reach you today. Please keep your phone handy.",
      ],
      Delivered: [
        "Your Order Has Been Delivered",
        "Your order has been delivered. We hope you enjoy it!",
      ],
      Cancelled: [
        "Order Cancelled",
        o.paymentStatus === "Refunded" || o.paymentStatus === "Paid"
          ? "Your order has been cancelled. If you paid online, your refund will be processed to the original payment method."
          : "Your order has been cancelled.",
      ],
    }[o.orderStatus];

    if (!copy) return false;

    return sendEmail({
      to: o.customer.email,
      subject: `${copy[0]} - ${o.orderNumber}`,
      html: layout(
        copy[0],
        `
        <p>Hi ${esc(o.customer.name)},</p>

        <p style="font-size:14px;line-height:1.8;">
        ${copy[1]}
        </p>

        ${infoCard(`
        <strong>Order Number:</strong> ${esc(o.orderNumber)}<br>
        <strong>Order Total:</strong> ${money(o.grandTotal)}
        `)}

        ${button(
          `${clientUrl()}/account/orders/${encodeURIComponent(o.orderNumber)}`,
          "View Order Details",
        )}
        `,
        "ORDER UPDATE",
      ),
    });
  },

  // ================================================
  // ADMIN: NEW ORDER
  // ================================================

  adminNewOrder: (o) =>
    sendEmail({
      to: env.adminEmail,
      subject: `New Order Received - ${o.orderNumber}`,
      html: layout(
        "You Have a New Order!",
        `
        <p>A customer has successfully placed a new order.</p>

        ${infoCard(`
        <strong>Order Number:</strong> ${esc(o.orderNumber)}<br>
        <strong>Customer:</strong> ${esc(o.customer.name)}<br>
        <strong>Phone:</strong> ${esc(o.customer.phone)}<br>
        <strong>Payment Method:</strong> ${esc(o.paymentMethod)}
        `)}

        ${sectionTitle("Order Items")}

        ${orderTable(o)}

        ${sectionTitle("Shipping Address")}

        <p style="font-size:13px;line-height:1.8;">
        ${addressBlock(o.shippingAddress)}
        </p>

        ${button(
          `${clientUrl()}/admin/orders/${encodeURIComponent(o._id)}`,
          "Manage This Order",
        )}
        `,
        "NEW ORDER ALERT",
      ),
    }),

  // ================================================
  // ADMIN: PAYMENT RECEIVED
  // ================================================

  adminPayment: (o) =>
    sendEmail({
      to: env.adminEmail,
      subject: `Payment Received - ${o.orderNumber}`,
      html: layout(
        "Payment Received Successfully",
        `
        <p>An online payment has been received.</p>

        ${infoCard(`
        <strong>Order:</strong> ${esc(o.orderNumber)}<br>
        <strong>Customer:</strong> ${esc(o.customer.name)}<br>
        <strong>Amount:</strong> ${money(o.grandTotal)}<br>
        <strong>Payment ID:</strong> ${esc(o.payment?.razorpayPaymentId || "N/A")}
        `)}

        ${button(
          `${clientUrl()}/admin/orders/${encodeURIComponent(o._id)}`,
          "View Order",
        )}
        `,
        "PAYMENT ALERT",
      ),
    }),

  // ================================================
  // ADMIN: ORDER STATUS UPDATE
  // ================================================

  adminStatus: (o) =>
    sendEmail({
      to: env.adminEmail,
      subject: `Order ${o.orderNumber} - ${o.orderStatus}`,
      html: layout(
        `Order ${o.orderStatus}`,
        `
        <p>An order status has been updated.</p>

        ${infoCard(`
        <strong>Order:</strong> ${esc(o.orderNumber)}<br>
        <strong>Customer:</strong> ${esc(o.customer.name)}<br>
        <strong>Status:</strong> ${esc(o.orderStatus)}<br>
        <strong>Total:</strong> ${money(o.grandTotal)}
        `)}

        ${button(
          `${clientUrl()}/admin/orders/${encodeURIComponent(o._id)}`,
          "Manage Order",
        )}
        `,
        "ORDER STATUS ALERT",
      ),
    }),

  // ================================================
  // ADMIN: CUSTOMER CANCELLED ORDER
  // ================================================

  adminCustomerCancelled: (o, cancellationReason = "") =>
    sendEmail({
      to: env.adminEmail,
      subject: `Customer Cancelled Order - ${o.orderNumber}`,
      html: layout(
        "Customer Cancelled an Order",
        `
        <div style="background:${brand.lightRed};padding:15px 18px;border-radius:9px;border-left:4px solid ${brand.red};margin-bottom:20px;">
        <div style="font-size:12px;font-weight:bold;color:${brand.red};letter-spacing:1px;">
        CUSTOMER CANCELLATION ALERT
        </div>

        <p style="font-size:14px;line-height:1.7;margin-bottom:0;">
        A customer has cancelled an order from your website.
        Please review the order and take any necessary action.
        </p>
        </div>

        ${sectionTitle("Customer Information")}

        ${infoCard(`
        <strong>Name:</strong> ${esc(o.customer.name)}<br>
        <strong>Email:</strong> ${esc(o.customer.email)}<br>
        <strong>Phone:</strong> ${esc(o.customer.phone)}
        `)}

        ${sectionTitle("Cancelled Order Details")}

        <table width="100%" cellpadding="0" cellspacing="0">
        ${detailRow("Order Number", esc(o.orderNumber))}
        ${detailRow("Order Amount", money(o.grandTotal))}
        ${detailRow("Payment Method", esc(o.paymentMethod))}
        ${detailRow("Payment Status", esc(o.paymentStatus))}
        ${detailRow("Order Status", "Cancelled")}
        </table>

        ${sectionTitle("Cancellation Reason")}

        ${infoCard(
          cancellationReason
            ? esc(cancellationReason)
            : "No cancellation reason was provided by the customer.",
          "#fff8ed",
        )}

        ${sectionTitle("Cancelled Products")}

        ${orderTable(o)}

        ${sectionTitle("Shipping Address")}

        <p style="font-size:13px;line-height:1.8;">
        ${addressBlock(o.shippingAddress)}
        </p>

        <div style="background:${brand.lightRed};padding:14px;border-radius:8px;margin-top:20px;">
        <strong style="color:${brand.red};font-size:13px;">
        Admin Action Required
        </strong>

        <p style="font-size:12px;color:${brand.gray};line-height:1.7;margin-bottom:0;">
        Check the order's payment and refund status. If the customer
        paid online, verify whether a refund needs to be processed.
        </p>
        </div>

        ${button(
          `${clientUrl()}/admin/orders/${encodeURIComponent(o._id)}`,
          "Review Cancelled Order",
        )}
        `,
        "IMPORTANT ADMIN ALERT",
      ),
    }),

  // ================================================
  // NEWSLETTER
  // ================================================

  newsletterWelcome: (email) =>
    sendEmail({
      to: email,
      subject: "You Are Subscribed - MS Punjabi Dry Fruits",
      html: layout(
        "Thanks for Subscribing!",
        `
        <p>You are now subscribed to MS Punjabi Dry Fruits updates.</p>

        <p style="font-size:14px;line-height:1.8;">
        Stay updated with new arrivals, festive combos,
        exclusive offers and more.
        </p>

        ${button(clientUrl() + "/products", "Browse Products")}
        `,
        "NEWSLETTER",
      ),
    }),

  // ================================================
  // CONTACT FORM
  // ================================================

  contactReceived: (m) =>
    Promise.all([
      // Customer confirmation
      sendEmail({
        to: m.email,
        subject: "We Received Your Message - MS Punjabi Dry Fruits",
        html: layout(
          "We Received Your Message",
          `
          <p>Hi ${safeName(m.name)},</p>

          <p style="font-size:14px;line-height:1.8;">
          Thank you for contacting MS Punjabi Dry Fruits.
          Our team has received your message and will get back to you shortly.
          </p>

          ${infoCard(`
          <strong>Your Message:</strong><br>
          ${esc(m.message)}
          `)}
          `,
          "CUSTOMER SUPPORT",
        ),
      }),

      // Admin notification
      sendEmail({
        to: env.adminEmail,
        subject: `New Contact Message - ${m.name}`,
        html: layout(
          "New Customer Enquiry",
          `
          <p>A new message has been submitted through your website.</p>

          ${infoCard(`
          <strong>Name:</strong> ${esc(m.name)}<br>
          <strong>Email:</strong> ${esc(m.email)}<br>
          <strong>Phone:</strong> ${esc(m.phone)}
          `)}

          ${sectionTitle("Customer Message")}

          ${infoCard(esc(m.message))}

          ${button(`mailto:${encodeURIComponent(m.email)}`, "Reply to Customer")}
          `,
          "NEW ENQUIRY",
        ),
      }),
    ]),
};
