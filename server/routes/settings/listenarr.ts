import ListenarrAPI from '@server/api/listenarr';
import type { ListenarrSettings } from '@server/lib/settings';
import { getSettings } from '@server/lib/settings';
import logger from '@server/logger';
import { Router } from 'express';

const listenarrRoutes = Router();

listenarrRoutes.get('/', (_req, res) => {
  res.status(200).json(getSettings().listenarr);
});

listenarrRoutes.post('/', async (req, res) => {
  const settings = getSettings();
  const newListenarr = req.body as ListenarrSettings;
  const lastItem = settings.listenarr[settings.listenarr.length - 1];
  newListenarr.id = lastItem ? lastItem.id + 1 : 0;

  if (newListenarr.isDefault) {
    settings.listenarr.forEach((server) => {
      server.isDefault = false;
    });
  }

  settings.listenarr = [...settings.listenarr, newListenarr];
  await settings.save();

  return res.status(201).json(newListenarr);
});

listenarrRoutes.post('/test', async (req, res, next) => {
  try {
    const listenarr = new ListenarrAPI({
      apiKey: req.body.apiKey,
      url: ListenarrAPI.buildUrl(req.body),
    });

    const [profiles, rootFolders] = await Promise.all([
      listenarr.getProfiles(),
      listenarr.getRootFolders(),
    ]);

    return res.status(200).json({
      profiles,
      rootFolders,
    });
  } catch (e) {
    logger.error('Failed to test Listenarr', {
      label: 'Listenarr',
      message: e.message,
    });

    next({ status: 500, message: 'Failed to connect to Listenarr' });
  }
});

listenarrRoutes.put<{ id: string }>('/:id', async (req, res) => {
  const settings = getSettings();
  const listenarrIndex = settings.listenarr.findIndex(
    (server) => server.id === Number(req.params.id)
  );

  if (listenarrIndex === -1) {
    return res
      .status(404)
      .json({ status: '404', message: 'Settings instance not found' });
  }

  if (req.body.isDefault) {
    settings.listenarr.forEach((server) => {
      server.isDefault = false;
    });
  }

  settings.listenarr[listenarrIndex] = {
    ...req.body,
    id: Number(req.params.id),
  } as ListenarrSettings;
  await settings.save();

  return res.status(200).json(settings.listenarr[listenarrIndex]);
});

listenarrRoutes.get<{ id: string }>('/:id/profiles', async (req, res, next) => {
  const settings = getSettings();
  const listenarrSettings = settings.listenarr.find(
    (server) => server.id === Number(req.params.id)
  );

  if (!listenarrSettings) {
    return next({ status: '404', message: 'Settings instance not found' });
  }

  const listenarr = new ListenarrAPI({
    apiKey: listenarrSettings.apiKey,
    url: ListenarrAPI.buildUrl(listenarrSettings),
  });

  return res.status(200).json(await listenarr.getProfiles());
});

listenarrRoutes.delete<{ id: string }>('/:id', async (req, res) => {
  const settings = getSettings();
  const listenarrIndex = settings.listenarr.findIndex(
    (server) => server.id === Number(req.params.id)
  );

  if (listenarrIndex === -1) {
    return res
      .status(404)
      .json({ status: '404', message: 'Settings instance not found' });
  }

  const removed = settings.listenarr.splice(listenarrIndex, 1);
  await settings.save();

  return res.status(200).json(removed[0]);
});

export default listenarrRoutes;
