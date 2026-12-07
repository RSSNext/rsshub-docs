import { readFile } from 'node:fs/promises';

type Category = { id: string; icon: string; en: string; zh: string };
type RouteData = {
  addedAt?: string;
  test?: { code: number };
  radar?: unknown;
  topFeeds?: { id: string; title: string }[];
};
type NamespaceData = { categories: string[]; routes: Record<string, RouteData> };

const categories: Category[] = JSON.parse(await readFile('src/public/categories.json', 'utf8'));

export const namespaceParams = (data: NamespaceData) => ({
  data: {
    ...data,
    routes: Object.fromEntries(
      Object.entries(data.routes).map(([path, route]) => [
        path,
        {
          ...route,
          addedAt: undefined,
          test: route.test && { code: route.test.code },
          radar: route.radar && true,
          topFeeds: route.topFeeds?.map(({ id, title }) => ({ id, title })),
        },
      ]),
    ),
  },
  categories: categories.filter((category) => data.categories.includes(category.id)),
});
