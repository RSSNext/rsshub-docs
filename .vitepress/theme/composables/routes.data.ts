import { readFile } from 'node:fs/promises';

import { defineLoader } from 'vitepress';

type Route = {
  name: string;
  zh?: { name?: string };
  features?: Record<string, unknown>;
  test?: { code: number };
};
type Namespace = {
  name: string;
  url?: string;
  categories: string[];
  heat: number;
  zh?: { name?: string };
  routes: Record<string, Route>;
};
type RoutesData = [
  namespaces: Record<string, Omit<Namespace, 'routes'> & { routes: Route[] }>,
  categories: { id: string; icon: string; en: string; zh: string }[],
];

declare const data: RoutesData;
export { data };

const read = async (file: string) => JSON.parse(await readFile(`src/public/${file}`, 'utf8'));
const zhName = (zh?: { name?: string }) => (zh?.name ? { name: zh.name } : undefined);

export default defineLoader({
  async load(): Promise<RoutesData> {
    const namespaces: Record<string, Namespace> = await read('routes.json');
    return [
      Object.fromEntries(
        Object.entries(namespaces).map(([id, { name, url, categories, heat, zh, routes }]) => [
          id,
          {
            name,
            url,
            categories,
            heat,
            zh: zhName(zh),
            routes: Object.values(routes).map(({ name, zh, features, test }) => ({
              name,
              zh: zhName(zh),
              features,
              test: test && { code: test.code },
            })),
          },
        ]),
      ),
      await read('categories.json'),
    ];
  },
});
