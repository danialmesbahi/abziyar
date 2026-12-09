import { createTestDatabase } from '@abziyar/db/testing';
import type { TestProject } from 'vitest/node';

export default async function setup(project: TestProject) {
  const { appUrl, ownerUrl } = await createTestDatabase(process.env.API_TEST_DATABASE ?? 'abziyar_api_test');
  project.provide('appUrl', appUrl);
  project.provide('ownerUrl', ownerUrl);
}

declare module 'vitest' {
  export interface ProvidedContext {
    appUrl: string;
    ownerUrl: string;
  }
}
