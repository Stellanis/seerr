import AudiobookDetails from '@app/components/AudiobookDetails';
import type { AudiobookResult } from '@server/models/Audiobook';
import axios from 'axios';
import type { GetServerSideProps, NextPage } from 'next';

interface AudiobookPageProps {
  audiobook?: AudiobookResult;
}

const AudiobookPage: NextPage<AudiobookPageProps> = ({ audiobook }) => {
  return <AudiobookDetails audiobook={audiobook} />;
};

export const getServerSideProps: GetServerSideProps<AudiobookPageProps> = async (
  ctx
) => {
  const response = await axios.get<AudiobookResult>(
    `http://${process.env.HOST || 'localhost'}:${
      process.env.PORT || 5055
    }/api/v1/audiobook/${ctx.query.asin}`,
    {
      headers: ctx.req?.headers?.cookie
        ? { cookie: ctx.req.headers.cookie }
        : undefined,
      validateStatus: (status) => status < 500,
    }
  );

  if (response.status === 404) {
    return { notFound: true };
  }

  return {
    props: {
      audiobook: response.data,
    },
  };
};

export default AudiobookPage;
