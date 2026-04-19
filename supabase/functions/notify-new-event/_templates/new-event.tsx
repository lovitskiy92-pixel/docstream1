import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
  Section,
  Button,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface NewEventNotificationProps {
  userName: string
  eventTitle: string
  eventDate: string
  eventTime: string
  eventType: string
  eventDescription?: string
  speakerName?: string
  cmePoints?: number
  price?: number
  eventUrl: string
}

export const NewEventNotificationEmail = ({
  userName,
  eventTitle,
  eventDate,
  eventTime,
  eventType,
  eventDescription,
  speakerName,
  cmePoints,
  price,
  eventUrl,
}: NewEventNotificationProps) => {
  return (
    <Html>
      <Head />
      <Preview>🎓 Новий захід: {eventTitle}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Text style={logoText}>Docstream</Text>
          </Section>
          
          <Heading style={h1}>🎓 Новий захід на платформі!</Heading>
          
          <Text style={text}>
            Вітаємо, <strong style={strongText}>{userName}</strong>!
          </Text>
          
          <Text style={text}>
            Раді повідомити вам про новий захід, який може вас зацікавити:
          </Text>

          <Section style={eventCard}>
            <Text style={eventTitleStyle}>{eventTitle}</Text>
            
            {eventDescription && (
              <Text style={descriptionText}>{eventDescription}</Text>
            )}
            
            <Section style={detailsSection}>
              <Text style={detailRow}>
                <span style={detailIcon}>📅</span>
                <span style={detailLabel}>Дата:</span> {eventDate}
              </Text>
              <Text style={detailRow}>
                <span style={detailIcon}>⏰</span>
                <span style={detailLabel}>Час:</span> {eventTime}
              </Text>
              <Text style={detailRow}>
                <span style={detailIcon}>📍</span>
                <span style={detailLabel}>Формат:</span> {eventType}
              </Text>
              {speakerName && (
                <Text style={detailRow}>
                  <span style={detailIcon}>👨‍⚕️</span>
                  <span style={detailLabel}>Лектор:</span> {speakerName}
                </Text>
              )}
              {cmePoints && cmePoints > 0 && (
                <Text style={detailRow}>
                  <span style={detailIcon}>⭐</span>
                  <span style={detailLabel}>Бали БПР:</span> {cmePoints}
                </Text>
              )}
              {price !== undefined && (
                <Text style={detailRow}>
                  <span style={detailIcon}>💰</span>
                  <span style={detailLabel}>Вартість:</span> {price > 0 ? `${price} грн` : 'Безкоштовно'}
                </Text>
              )}
            </Section>
          </Section>

          <Text style={text}>
            Не пропустіть можливість отримати нові знання та бали БПР!
          </Text>

          <Section style={buttonContainer}>
            <Button href={eventUrl} style={button}>
              Переглянути захід →
            </Button>
          </Section>

          <Text style={footer}>
            З повагою,<br />
            Команда Docstream
          </Text>

          <Text style={disclaimer}>
            Ви отримали цей лист, тому що є зареєстрованим користувачем Docstream.<br />
            Якщо ви не бажаєте отримувати такі повідомлення, зверніться до служби підтримки.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default NewEventNotificationEmail;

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

const h1 = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '20px 0 40px',
  padding: '0 48px',
  textAlign: 'center' as const,
}

const text = {
  color: '#e0e0e0',
  fontSize: '16px',
  lineHeight: '26px',
  padding: '0 48px',
  margin: '16px 0',
}

const strongText = {
  color: '#00ff88',
  fontWeight: 'bold',
}

const eventCard = {
  backgroundColor: '#2a2a2a',
  padding: '30px',
  margin: '30px 48px',
  borderRadius: '12px',
  border: '1px solid #3a3a3a',
}

const eventTitleStyle = {
  color: '#00ff88',
  fontSize: '22px',
  fontWeight: 'bold',
  margin: '0 0 16px 0',
  lineHeight: '30px',
}

const descriptionText = {
  color: '#c0c0c0',
  fontSize: '14px',
  lineHeight: '22px',
  margin: '0 0 20px 0',
}

const detailsSection = {
  margin: '0',
}

const detailRow = {
  color: '#e0e0e0',
  fontSize: '15px',
  lineHeight: '28px',
  margin: '8px 0',
  display: 'flex',
  alignItems: 'center',
}

const detailIcon = {
  marginRight: '12px',
  fontSize: '16px',
}

const detailLabel = {
  color: '#00ff88',
  fontWeight: '600',
  marginRight: '8px',
  minWidth: '80px',
  display: 'inline-block',
}

const buttonContainer = {
  textAlign: 'center' as const,
  margin: '32px 0',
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
  padding: '16px 40px',
  margin: '0 auto',
}

const footer = {
  color: '#e0e0e0',
  fontSize: '16px',
  lineHeight: '26px',
  padding: '0 48px',
  margin: '16px 0',
}

const disclaimer = {
  color: '#707070',
  fontSize: '12px',
  lineHeight: '20px',
  padding: '0 48px',
  margin: '32px 0 16px',
  textAlign: 'center' as const,
}
