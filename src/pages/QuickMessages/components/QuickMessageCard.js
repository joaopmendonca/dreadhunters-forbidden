import Card from '../../../shared/components/Card';
import { buildMediaSrc } from '../utils';
import { CHANNEL_TYPE_LABELS } from '../constants';

export default function QuickMessageCard({ quickMessage, onEdit, onDelete }) {
  return (
    <Card variant="orange">
      <Card.TopBar
        badge={
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {!quickMessage.active && <Card.Badge variant="gray">Inativa</Card.Badge>}
            {(quickMessage.channelTypes || []).map(type => (
              <Card.Badge key={type} variant="orange">
                {CHANNEL_TYPE_LABELS[type] || type}
              </Card.Badge>
            ))}
          </div>
        }
      >
        <Card.Actions
          onEdit={() => onEdit(quickMessage)}
          onDelete={() => onDelete(quickMessage._id)}
        />
      </Card.TopBar>

      <Card.Header
        image={quickMessage.mediaUrl ? buildMediaSrc(quickMessage.mediaUrl) : null}
        title={quickMessage.text}
      />

      <Card.Body>
        <Card.Section title="Status">
          <p>{quickMessage.active ? 'Ativa' : 'Inativa'}</p>
        </Card.Section>
      </Card.Body>
    </Card>
  );
}
