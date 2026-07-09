import Button from '@app/components/Common/Button';
import Header from '@app/components/Common/Header';
import ListView from '@app/components/Common/ListView';
import PageTitle from '@app/components/Common/PageTitle';
import useDiscover from '@app/hooks/useDiscover';
import globalMessages from '@app/i18n/globalMessages';
import ErrorPage from '@app/pages/_error';
import defineMessages from '@app/utils/defineMessages';
import type { AudiobookResult } from '@server/models/Audiobook';
import type {
  MovieResult,
  PersonResult,
  TvResult,
} from '@server/models/Search';
import { BookOpenIcon, FilmIcon } from '@heroicons/react/24/outline';
import { useRouter } from 'next/router';
import { useIntl } from 'react-intl';

const messages = defineMessages('components.Search', {
  search: 'Search',
  searchresults: 'Search Results',
  moviesAndSeries: 'Movies & Series',
});

const Search = () => {
  const intl = useIntl();
  const router = useRouter();
  const isAudiobookSearch = router.query.type === 'audiobook';

  const setSearchType = (type: 'all' | 'audiobook') => {
    const nextQuery = { ...router.query };

    if (type === 'audiobook') {
      nextQuery.type = 'audiobook';
    } else {
      delete nextQuery.type;
    }

    router.replace({
      pathname: router.pathname,
      query: nextQuery,
    });
  };

  const {
    isLoadingInitialData,
    isEmpty,
    isLoadingMore,
    isReachingEnd,
    titles,
    fetchMore,
    error,
  } = useDiscover<MovieResult | TvResult | PersonResult | AudiobookResult>(
    isAudiobookSearch ? `/api/v1/search/audiobook` : `/api/v1/search`,
    {
      query: router.query.query,
    },
    { hideAvailable: false, hideBlocklisted: false }
  );

  if (error) {
    return <ErrorPage statusCode={500} />;
  }

  return (
    <>
      <PageTitle title={intl.formatMessage(messages.search)} />
      <div className="mb-5 mt-1">
        <Header>{intl.formatMessage(messages.searchresults)}</Header>
      </div>
      <div className="mb-6 flex gap-2">
        <Button
          buttonType={isAudiobookSearch ? 'default' : 'primary'}
          buttonSize="sm"
          onClick={() => setSearchType('all')}
        >
          <FilmIcon className="mr-1.5 h-4 w-4" />
          {intl.formatMessage(messages.moviesAndSeries)}
        </Button>
        <Button
          buttonType={isAudiobookSearch ? 'primary' : 'default'}
          buttonSize="sm"
          onClick={() => setSearchType('audiobook')}
        >
          <BookOpenIcon className="mr-1.5 h-4 w-4" />
          {intl.formatMessage(globalMessages.audiobooks)}
        </Button>
      </div>
      <ListView
        items={titles}
        isEmpty={isEmpty}
        isLoading={
          isLoadingInitialData || (isLoadingMore && (titles?.length ?? 0) > 0)
        }
        isReachingEnd={isReachingEnd}
        onScrollBottom={fetchMore}
      />
    </>
  );
};

export default Search;
