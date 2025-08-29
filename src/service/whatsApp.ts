import axios from 'axios';

export async function sendWhatsAppMessage(groupName: string, message: string): Promise<void> {
  try {
    const response = await axios.post('https://whatsapp-api.x-studio.io/send-message', {
      groupName,
      message,
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    console.log('WhatsApp API response:', response.data);
  } catch (error: any) {
    console.error('WhatsApp API Error:', error.response?.data || error.message);
    throw new Error(`WhatsApp API failed: ${error.response?.status} - ${error.response?.data || error.message}`);
  }
}
