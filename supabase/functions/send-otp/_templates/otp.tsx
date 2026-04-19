import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Section,
  Img,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface OtpEmailProps {
  token: string
  userEmail: string
  type: 'signup' | 'magiclink' | 'recovery'
  logoUrl?: string
  actionLink?: string
}

export const OtpEmail = ({
  token,
  userEmail,
  type,
  logoUrl,
  actionLink,
}: OtpEmailProps) => {
  const titles = {
    signup: 'Підтвердження реєстрації',
    magiclink: 'Вхід до системи',
    recovery: 'Відновлення пароля',
  };

  const descriptions = {
    signup: `Ви отримали цей лист, тому що зареєструвалися на платформі Docstream з email ${userEmail}.`,
    magiclink: `Ви отримали цей лист, тому що запросили вхід до Docstream з email ${userEmail}.`,
    recovery: `Ви отримали цей лист, тому що надіслали запит на відновлення пароля для акаунту ${userEmail}.`,
  };

  return (
    <Html>
      <Head />
      <Preview>{titles[type]} Docstream</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            {logoUrl ? (
              <Img src={logoUrl} alt="Docstream logo" style={logoImg} />
            ) : (
              <Text style={logoText}>Docstream</Text>
            )}
          </Section>
          <Heading style={h1}>{titles[type]}</Heading>
          <Text style={text}>{descriptions[type]}</Text>
          <Section style={codeContainer}>
            <Text style={codeText}>{token}</Text>
          </Section>
          {/** Optional fallback button if mail clients block codes */}
          {actionLink ? (
            <Section style={codeContainer}>
              <a href={actionLink} target="_blank" style={button as any}>
                Увійти за посиланням
              </a>
            </Section>
          ) : null}
          <Text style={text}>
            Введіть цей код на сторінці верифікації.
          </Text>
          <Text style={footerText}>
            Код дійсний протягом 60 хвилин.
          </Text>
          <Text style={footerText}>
            Якщо ви не надсилали цей запит, просто проігноруйте цей лист.
          </Text>
          <Text style={footer}>
            З повагою,<br />
            Команда Docstream
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default OtpEmail

const main = {
  backgroundColor: '#0a0a0a',
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
}

const container = {
  backgroundColor: '#1a1a1a',
  margin: '0 auto',
  padding: '20px 0 48px',
  marginBottom: '64px',
  maxWidth: '600px',
  border: '1px solid #2a2a2a',
}

const logoSection = {
  padding: '40px 48px 20px',
  textAlign: 'center' as const,
}

const logoText = {
  color: '#00ff88',
  fontSize: '42px',
  fontWeight: 'bold',
  margin: '0',
  letterSpacing: '-0.5px',
}

const logoImg = {
  display: 'block',
  margin: '0 auto',
  maxWidth: '180px',
  height: 'auto',
}

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '20px 0 40px',
  padding: '0 48px',
}

const text = {
  color: '#e0e0e0',
  fontSize: '16px',
  lineHeight: '26px',
  padding: '0 48px',
}

const codeContainer = {
  padding: '20px 48px',
  textAlign: 'center' as const,
}

const codeText = {
  color: '#00ff88',
  fontSize: '48px',
  fontWeight: 'bold',
  letterSpacing: '8px',
  margin: '0',
  padding: '20px',
  backgroundColor: '#0a0a0a',
  borderRadius: '12px',
  border: '2px solid #00ff88',
  display: 'inline-block',
}

const button = {
  backgroundColor: '#00ff88',
  borderRadius: '8px',
  color: '#0a0a0a',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 20px',
}

const footerText = {
  color: '#a0a0a0',
  fontSize: '14px',
  lineHeight: '22px',
  padding: '0 48px',
  marginTop: '12px',
}

const footer = {
  color: '#a0a0a0',
  fontSize: '14px',
  lineHeight: '22px',
  padding: '0 48px',
  marginTop: '32px',
}