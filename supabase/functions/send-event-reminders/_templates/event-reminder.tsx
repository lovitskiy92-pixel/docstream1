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

interface EventReminderProps {
  userName: string
  eventTitle: string
  eventDate: string
  eventTime: string
  eventType: string
  eventLocation?: string
  eventUrl: string
}

export const EventReminderEmail = ({
  userName,
  eventTitle,
  eventDate,
  eventTime,
  eventType,
  eventLocation,
  eventUrl,
}: EventReminderProps) => {
  return (
    <Html>
      <Head />
      <Preview>Нагадування: {eventTitle} починається через годину</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoSection}>
            <Text style={logoText}>Docstream</Text>
          </Section>
          
          <Heading style={h1}>⏰ Нагадування про захід</Heading>
          
          <Text style={text}>
            Вітаємо, <strong style={strongText}>{userName}</strong>!
          </Text>
          
          <Text style={text}>
            Нагадуємо, що через <strong style={strongText}>1 годину</strong> починається захід, на який ви зареєстровані:
          </Text>

          <Section style={eventCard}>
            <Text style={eventTitle}>{eventTitle}</Text>
            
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
              {eventLocation && (
                <Text style={detailRow}>
                  <span style={detailIcon}>📍</span>
                  <span style={detailLabel}>Локація:</span> {eventLocation}
                </Text>
              )}
            </Section>
          </Section>

          <Text style={text}>
            Рекомендуємо приєднатися заздалегідь для перевірки технічної готовності.
          </Text>

          <Section style={buttonContainer}>
            <Button href={eventUrl} style={button}>
              Перейти до заходу →
            </Button>
          </Section>

          <Text style={footerText}>
            Бажаємо вам продуктивного навчання!
          </Text>

          <Text style={footer}>
            З повагою,<br />
            Команда Docstream
          </Text>

          <Text style={disclaimer}>
            Ви отримали цей лист, тому що зареєстровані на захід у Docstream.
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default EventReminderEmail;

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

const eventTitle = {
  color: '#00ff88',
  fontSize: '22px',
  fontWeight: 'bold',
  margin: '0 0 20px 0',
  lineHeight: '30px',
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

const footerText = {
  color: '#a0a0a0',
  fontSize: '14px',
  lineHeight: '24px',
  padding: '0 48px',
  margin: '24px 0 16px',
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
