import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Section,
  Img,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface PasswordRecoveryEmailProps {
  resetLink: string
  userEmail: string
  logoUrl?: string
}

export const PasswordRecoveryEmail = ({
  resetLink,
  userEmail,
  logoUrl,
}: PasswordRecoveryEmailProps) => (
  <Html>
    <Head />
    <Preview>Відновлення пароля Docstream</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={logoSection}>
          {logoUrl ? (
            <Img src={logoUrl} alt="Docstream logo" style={logoImg} />
          ) : (
            <Text style={logoText}>Docstream</Text>
          )}
        </Section>
        <Heading style={h1}>Відновлення пароля</Heading>
        <Text style={text}>
          Ви отримали цей лист, тому що надіслали запит на відновлення пароля для акаунту {userEmail}.
        </Text>
        <Section style={buttonContainer}>
          <Link
            href={resetLink}
            target="_blank"
            style={button}
          >
            Скинути пароль
          </Link>
        </Section>
        <Text style={text}>
          Якщо кнопка не працює, скопіюйте та вставте це посилання у ваш браузер:
        </Text>
        <Text style={link}>{resetLink}</Text>
        <Text style={footerText}>
          Це посилання дійсне протягом 60 хвилин.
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
)

export default PasswordRecoveryEmail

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

const buttonContainer = {
  padding: '27px 48px',
}

const button = {
  backgroundColor: '#00ff88',
  borderRadius: '8px',
  color: '#0a0a0a',
  fontSize: '16px',
  fontWeight: 'bold',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  padding: '14px 20px',
}

const link = {
  color: '#00ff88',
  fontSize: '14px',
  textDecoration: 'underline',
  padding: '0 48px',
  wordBreak: 'break-all' as const,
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
