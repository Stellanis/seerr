import Modal from '@app/components/Common/Modal';
import useToasts from '@app/hooks/useToasts';
import globalMessages from '@app/i18n/globalMessages';
import defineMessages from '@app/utils/defineMessages';
import { MediaStatus, MediaType } from '@server/constants/media';
import type { AudiobookResult } from '@server/models/Audiobook';
import axios from 'axios';
import { useState } from 'react';
import { useIntl } from 'react-intl';

const messages = defineMessages('components.RequestModal.Audiobook', {
  requesttitle: 'Request Audiobook',
  requestSuccess: '<strong>{title}</strong> successfully requested!',
  requesterror: 'Something went wrong while submitting the request.',
});

interface AudiobookRequestModalProps {
  audiobook: AudiobookResult;
  onComplete?: (newStatus: MediaStatus) => void;
  onCancel?: () => void;
  onUpdating?: (isUpdating: boolean) => void;
}

const AudiobookRequestModal = ({
  audiobook,
  onComplete,
  onCancel,
  onUpdating,
}: AudiobookRequestModalProps) => {
  const intl = useIntl();
  const { addToast } = useToasts();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const requestAudiobook = async () => {
    setIsSubmitting(true);
    onUpdating?.(true);

    try {
      await axios.post('/api/v1/request', {
        mediaType: MediaType.AUDIOBOOK,
        mediaId: audiobook.id,
        is4k: false,
        asin: audiobook.asin,
        isbn: audiobook.isbn,
        title: audiobook.title,
        subtitle: audiobook.subtitle,
        authors: audiobook.authors,
        narrators: audiobook.narrators,
        series: audiobook.series,
        seriesNumber: audiobook.seriesNumber,
        publishYear: audiobook.publishYear,
        publishedDate: audiobook.publishedDate,
        runtime: audiobook.runtime,
        description: audiobook.description,
        imageUrl: audiobook.imageUrl,
        source: audiobook.source,
      });

      addToast(
        <span>
          {intl.formatMessage(messages.requestSuccess, {
            title: audiobook.title,
            strong: (msg: React.ReactNode) => <strong>{msg}</strong>,
          })}
        </span>,
        { appearance: 'success', autoDismiss: true }
      );
      onComplete?.(MediaStatus.PENDING);
    } catch {
      addToast(intl.formatMessage(messages.requesterror), {
        appearance: 'error',
        autoDismiss: true,
      });
    } finally {
      setIsSubmitting(false);
      onUpdating?.(false);
    }
  };

  return (
    <Modal
      title={intl.formatMessage(messages.requesttitle)}
      onCancel={onCancel}
      okText={intl.formatMessage(globalMessages.request)}
      okDisabled={isSubmitting}
      okButtonType="primary"
      onOk={requestAudiobook}
    >
      <div className="space-y-2 text-sm text-gray-300">
        <div className="font-semibold text-white">{audiobook.title}</div>
        {audiobook.authors.length > 0 && (
          <div>{audiobook.authors.join(', ')}</div>
        )}
      </div>
    </Modal>
  );
};

export default AudiobookRequestModal;
