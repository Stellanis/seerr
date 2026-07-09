import Button from '@app/components/Common/Button';
import PageTitle from '@app/components/Common/PageTitle';
import RequestModal from '@app/components/RequestModal';
import StatusBadge from '@app/components/StatusBadge';
import useToasts from '@app/hooks/useToasts';
import { Permission, useUser } from '@app/hooks/useUser';
import defineMessages from '@app/utils/defineMessages';
import { MediaRequestStatus, MediaType } from '@server/constants/media';
import type { AudiobookResult } from '@server/models/Audiobook';
import { BookOpenIcon } from '@heroicons/react/24/outline';
import ErrorPage from '@app/pages/_error';
import Image from 'next/image';
import { useState } from 'react';
import { useIntl } from 'react-intl';
import useSWR from 'swr';

const messages = defineMessages('components.AudiobookDetails', {
  byline: 'by {authors}',
  narratedBy: 'Narrated by {narrators}',
  overview: 'Overview',
  request: 'Request',
  unavailable: 'Audiobook not found.',
  runtime: '{minutes} minutes',
});

interface AudiobookDetailsProps {
  audiobook?: AudiobookResult;
}

const AudiobookDetails = ({ audiobook }: AudiobookDetailsProps) => {
  const intl = useIntl();
  const { hasPermission } = useUser();
  const { addToast } = useToasts();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const { data, mutate } = useSWR<AudiobookResult>(
    audiobook ? `/api/v1/audiobook/${audiobook.asin}` : null,
    { fallbackData: audiobook }
  );

  if (!data) {
    return <ErrorPage statusCode={404} />;
  }

  const canRequest = hasPermission([
    Permission.REQUEST,
    Permission.REQUEST_MOVIE,
    Permission.REQUEST_TV,
  ]);
  const isRequested = !!data.mediaInfo?.requests?.some((request) =>
    [
      MediaRequestStatus.PENDING,
      MediaRequestStatus.APPROVED,
      MediaRequestStatus.COMPLETED,
    ].includes(request.status)
  );
  const subtitleParts = [
    data.authors.length
      ? intl.formatMessage(messages.byline, { authors: data.authors.join(', ') })
      : undefined,
    data.publishYear,
  ].filter(Boolean);

  return (
    <>
      <PageTitle title={data.title} />
      <div className="media-page">
        <div className="media-header">
          <div className="relative z-10 flex flex-col gap-6 p-4 sm:flex-row sm:p-8">
            <div className="relative aspect-[2/3] w-40 flex-shrink-0 overflow-hidden rounded-md bg-gray-800 shadow sm:w-56">
              {data.imageUrl ? (
                <Image
                  src={data.imageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 14rem, 10rem"
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-500">
                  <BookOpenIcon className="h-16 w-16" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap gap-2">
                <StatusBadge
                  status={data.mediaInfo?.status}
                  downloadItem={data.mediaInfo?.downloadStatus}
                  serviceUrl={data.mediaInfo?.serviceUrl}
                  mediaType={MediaType.AUDIOBOOK}
                  title={data.title}
                />
              </div>
              <h1 className="mb-2 text-3xl font-bold text-white sm:text-5xl">
                {data.title}
              </h1>
              {data.subtitle && (
                <div className="mb-2 text-xl text-gray-300">{data.subtitle}</div>
              )}
              {subtitleParts.length > 0 && (
                <div className="mb-4 text-gray-300">{subtitleParts.join(' | ')}</div>
              )}
              {data.narrators.length > 0 && (
                <div className="mb-4 text-gray-400">
                  {intl.formatMessage(messages.narratedBy, {
                    narrators: data.narrators.join(', '),
                  })}
                </div>
              )}
              <div className="mb-6 flex flex-wrap gap-3 text-sm text-gray-400">
                {data.series && (
                  <span>
                    {data.series}
                    {data.seriesNumber ? ` #${data.seriesNumber}` : ''}
                  </span>
                )}
                {data.runtime && (
                  <span>
                    {intl.formatMessage(messages.runtime, {
                      minutes: data.runtime,
                    })}
                  </span>
                )}
                <span>ASIN {data.asin}</span>
              </div>
              {canRequest && !isRequested && (
                <Button buttonType="primary" onClick={() => setShowRequestModal(true)}>
                  {intl.formatMessage(messages.request)}
                </Button>
              )}
            </div>
          </div>
        </div>
        <div className="px-4 py-6 sm:px-8">
          <h2 className="mb-3 text-xl font-semibold text-white">
            {intl.formatMessage(messages.overview)}
          </h2>
          <p className="max-w-4xl whitespace-pre-line text-gray-300">
            {data.description}
          </p>
        </div>
      </div>
      {showRequestModal && (
        <RequestModal
          show={showRequestModal}
          type="audiobook"
          tmdbId={data.id}
          audiobook={data}
          onCancel={() => setShowRequestModal(false)}
          onComplete={() => {
            setShowRequestModal(false);
            mutate();
            addToast(`${data.title} requested successfully.`, {
              appearance: 'success',
              autoDismiss: true,
            });
          }}
        />
      )}
    </>
  );
};

export default AudiobookDetails;
