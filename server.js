const path = require('path');
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const mailHost = process.env.MAIL_HOST || 'smtp.qq.com';
const mailPort = Number(process.env.MAIL_PORT || 465);
const mailUser = process.env.MAIL_USER || '907516241@qq.com';
const mailPass = process.env.MAIL_PASS || '';
const mailTo = process.env.MAIL_TO || 'gavincoder@163.com';
const mailFromLabel = process.env.MAIL_FROM_LABEL || '国科智飞官网';

const transporter = nodemailer.createTransport({
  host: mailHost,
  port: mailPort,
  secure: true,
  auth: {
    user: mailUser,
    pass: mailPass,
  },
});

transporter.verify(err => {
  if (err) {
    console.error('邮件服务配置验证失败:', err.message);
  } else {
    console.log('邮件服务已准备就绪');
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, company, phone, scene, message } = req.body || {};

  if (!name || !company || !phone || !scene || !message) {
    return res.status(400).json({ success: false, message: '请完善必填信息' });
  }

  const subject = `${mailFromLabel} | 合作咨询 - ${company}`;
  const text = `姓名: ${name}\n公司: ${company}\n手机: ${phone}\n应用场景: ${scene}\n\n需求描述:\n${message}`;

  try {
    await transporter.sendMail({
      from: `${mailFromLabel} <${mailUser}>`,
      to: mailTo,
      subject,
      text,
    });

    return res.json({ success: true });
  } catch (error) {
    console.error('发送邮件失败', error);
    return res.status(500).json({ success: false, message: '发送失败，请稍后再试' });
  }
});

const staticDir = path.join(__dirname);
const LONG_CACHE_SECONDS = 60 * 60 * 24 * 7; // 7 days for versioned assets

app.use(
  express.static(staticDir, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      } else if (/\.(?:css|js|woff2|png|jpe?g|svg|gif|webp)$/i.test(filePath)) {
        res.setHeader('Cache-Control', `public, max-age=${LONG_CACHE_SECONDS}`);
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
