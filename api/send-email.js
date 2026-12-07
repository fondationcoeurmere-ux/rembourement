import { Resend } from 'resend';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const emailTo = process.env.EMAIL_TO;

  if (!apiKey || !emailTo) {
    console.error('Variables manquantes', { hasKey: !!apiKey, emailTo });
    return res.status(500).json({ error: 'Configuration manquante.' });
  }

  const resend = new Resend(apiKey);
  const { platform, fullName, phoneNumber, amount } = req.body || {};

  const html = `
    <div style="font-family: Arial, sans-serif;">
      <h2>Nouvelle demande ${platform}</h2>
      <p>Nom : ${fullName}</p>
      <p>Téléphone : ${phoneNumber}</p>
      <p>Montant : ${amount}</p>
    </div>
  `;

  const { data, error } = await resend.emails.send({
    from: 'no-reply@remboursementdestransferts.com',
    to: emailTo,
    subject: `Nouvelle demande de remboursement ${platform}`,
    html,
  });

  if (error) {
    console.error('Erreur Resend :', JSON.stringify(error));
    return res.status(500).json({ error: error.message });
  }

  console.log('Email envoyé, id :', data.id);
  return res.status(200).json({ success: true, id: data.id });
}