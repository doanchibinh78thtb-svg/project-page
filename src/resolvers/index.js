import Resolver from '@forge/resolver';
import { api, route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getOverview', async ({ context }) => {
  const projectKey = context.extension.project.key;
  const projectType = context.extension.project.type;

  const response = await api.asApp().requestJira(
    route`/rest/api/3/search?jql=project=${projectKey}&maxResults=0`
  );
  const data = await response.json();

  return {
    key: projectKey,
    type: projectType,
    totalIssues: data.total
  };
});

resolver.define('getRecentIssues', async ({ context }) => {
  const projectKey = context.extension.project.key;

  const response = await api.asApp().requestJira(
    route`/rest/api/3/search?jql=project=${projectKey} ORDER BY created DESC&maxResults=5`
  );
  const data = await response.json();
  return data.issues || [];
});

resolver.define('getTeam', async ({ context }) => {
  const projectKey = context.extension.project.key;

  const response = await api.asApp().requestJira(
    route`/rest/api/3/search?jql=project=${projectKey} AND assignee EMPTY == false AND updated >= -7d&fields=assignee`
  );
  const data = await response.json();

  
  const uniqueUsers = Array.from(
    new Map(data.issues.map(i => [i.fields.assignee.accountId, i.fields.assignee])).values()
  );

  return uniqueUsers;
});

export const handler = resolver.getDefinitions();