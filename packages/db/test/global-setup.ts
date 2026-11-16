import type { TestProject } from 'vitest/node';
import { createTestDatabase } from '../src/testing';

export default async function setup(project: TestProject) {
  const { appUrl, ownerUrl } = await createTestDatabase('abziyar_test');
  project.provide('appUrl', appUrl);
  project.provide('ownerUrl', ownerUrl);
}

declare module 'vitest' {
  export interface ProvidedContext {
    appUrl: string;
    ownerUrl: string;
  }
}
