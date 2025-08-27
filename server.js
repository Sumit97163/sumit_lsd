const express = require('express');
const axios = require('axios');
const crypto = require('crypto');
const cors = require('cors');
const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());
app.use(cors());

// Configuration - in production, use environment variables
const config = {
  shopify: {
    webhookSecret: process.env.SHOPIFY_WEBHOOK_SECRET || 'your_shopify_webhook_secret'
  },
  leadquared: {
    apiKey: process.env.LEADQUARED_API_KEY || 'your_leadquared_api_key',
    secretKey: process.env.LEADQUARED_SECRET_KEY || 'your_leadquared_secret_key',
    apiUrl: 'https://api.leadquared.com/v2/LeadManagement.svc/'
  }
};

// Verify Shopify webhook
const verifyShopifyWebhook = (req, res, buf) => {
  const hmac = req.get('X-Shopify-Hmac-Sha256');
  const topic = req.get('X-Shopify-Topic');
  const shop = req.get('X-Shopify-Shop-Domain');
  
  if (!hmac) {
    throw new Error('Missing Shopify HMAC signature');
  }
  
  const generatedHash = crypto
    .createHmac('sha256', config.shopify.webhookSecret)
    .update(buf)
    .digest('base64');
  
  if (generatedHash !== hmac) {
    throw new Error('Invalid Shopify webhook signature');
  }
  
  console.log(`Valid webhook received from ${shop} for topic ${topic}`);
};

app.use(express.json({ verify: verifyShopifyWebhook }));

// Map Shopify order to Leadquared lead format
function mapOrderToLead(order) {
  const { customer, line_items, total_price, order_number, financial_status } = order;
  
  // Construct the core lead object
  const lead = {
    "FirstName": customer.first_name || '',
    "LastName": customer.last_name || '',
    "Email": customer.email,
    "Phone": customer.phone || '',
    "City": customer.default_address?.city || '',
    "Address": customer.default_address?.address1 || '',
    "Company": customer.default_address?.company || '',
    "CustomFields": [
      {
        "SchemaName": "ShopifyOrderID",
        "Value": order_number.toString()
      },
      {
        "SchemaName": "TotalOrderValue",
        "Value": total_price
      },
      {
        "SchemaName": "FinancialStatus",
        "Value": financial_status
      }
    ]
  };

  // Add purchased products as a comma-separated list
  if (line_items && line_items.length > 0) {
    const productNames = line_items.map(item => item.name);
    lead.CustomFields.push({
      "SchemaName": "PurchasedProducts",
      "Value": productNames.join(', ')
    });
  }

  return lead;
}

// Send data to Leadquared
async function sendToLeadquared(leadData) {
  try {
    const response = await axios.post(
      `${config.leadquared.apiUrl}/Lead.CreateOrUpdate`,
      leadData,
      {
        headers: {
          'Content-Type': 'application/json',
          'AccessKey': config.leadquared.apiKey,
          'SecretKey': config.leadquared.secretKey
        }
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Error sending to Leadquared:', error.response?.data || error.message);
    throw error;
  }
}

// Webhook endpoint for Shopify
app.post('/webhook/orders/create', async (req, res) => {
  try {
    const order = req.body;
    
    // Map Shopify order to Leadquared format
    const leadData = mapOrderToLead(order);
    
    // Send to Leadquared
    const result = await sendToLeadquared(leadData);
    
    console.log(`Successfully processed order #${order.order_number} from ${order.customer.email}`);
    
    res.status(200).json({ 
      success: true, 
      message: 'Order processed successfully',
      leadData 
    });
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Endpoint to manually sync an order
app.post('/sync/order', async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // In a real implementation, you would fetch the order from Shopify API
    // const order = await shopify.order.get(orderId);
    
    // For demonstration, we'll use a mock order
    const mockOrder = {
      order_number: orderId || '1001',
      customer: {
        first_name: 'John',
        last_name: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        default_address: {
          city: 'New York',
          address1: '123 Main St',
          company: 'Example Inc.'
        }
      },
      line_items: [
        { name: 'Product 1' },
        { name: 'Product 2' }
      ],
      total_price: '199.99',
      financial_status: 'paid'
    };
    
    const leadData = mapOrderToLead(mockOrder);
    const result = await sendToLeadquared(leadData);
    
    res.status(200).json({
      success: true,
      message: `Order ${orderId} synced successfully`,
      result
    });
  } catch (error) {
    console.error('Error syncing order:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    service: 'Shopify-Leadquared Integration',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(port, () => {
  console.log(`Integration server running on port ${port}`);
  console.log(`Webhook endpoint: http://localhost:${port}/webhook/orders/create`);
  console.log(`Health check: http://localhost:${port}/health`);
});

module.exports = app;