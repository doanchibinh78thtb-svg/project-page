import React, { useEffect, useState } from 'react';
import ForgeReconciler, { 
  Text, 
  Tabs, 
  TabList, 
  Tab, 
  TabPanel, 
  Box, 
  Heading, 
  Strong, 
  Table, 
  Head, 
  Row, 
  Cell, 
  Body 
} from '@forge/react';
import { invoke, view } from '@forge/bridge';

const App = () => {
  const [context, setContext] = useState(null);
  const [overview, setOverview] = useState(null);
  const [recentIssues, setRecentIssues] = useState([]);
  const [team, setTeam] = useState([]);
  const [history, setHistory] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);

  useEffect(() => {
    view.createHistory().then((h) => {
      setHistory(h);
      // Đồng bộ tab dựa trên URL ban đầu
      const path = h.location.pathname;
      if (path === '/recent') setSelectedTab(1);
      else if (path === '/team') setSelectedTab(2);
    });

    view.getContext().then(setContext);
  }, []);

  useEffect(() => {
    if (context) {
      invoke('getOverview').then(setOverview);
      invoke('getRecentIssues').then(setRecentIssues);
      invoke('getTeam').then(setTeam);
    }
  }, [context]);

  const handleTabChange = (index) => {
    setSelectedTab(index);
    if (history) {
      const paths = ['/', '/recent', '/team'];
      history.push(paths[index]);
    }
  };

  if (!context || !overview) return <Text>Loading Project Hub...</Text>;

  return (
    <Box padding="space.200">
      <Heading size="large">Project Hub: {context.extension.project.key}</Heading>
      <Tabs onChange={handleTabChange} selected={selectedTab}>
        <TabList>
          <Tab>Overview</Tab>
          <Tab>Recent Issues</Tab>
          <Tab>Team</Tab>
        </TabList>
        <TabPanel>
          <Box padding="space.200">
            <Text><Strong>Project Key:</Strong> {overview.key}</Text>
            <Text><Strong>Project Type:</Strong> {overview.type}</Text>
            <Text><Strong>Total Issues:</Strong> {overview.totalIssues}</Text>
          </Box>
        </TabPanel>
        <TabPanel>
          <Table>
            <Head>
              <Row>
                <Cell><Text><Strong>Key</Strong></Text></Cell>
                <Cell><Text><Strong>Summary</Strong></Text></Cell>
                <Cell><Text><Strong>Created</Strong></Text></Cell>
              </Row>
            </Head>
            <Body>
              {recentIssues.map(issue => (
                <Row key={issue.key}>
                  <Cell><Text>{issue.key}</Text></Cell>
                  <Cell><Text>{issue.fields.summary}</Text></Cell>
                  <Cell><Text>{new Date(issue.fields.created).toLocaleDateString()}</Text></Cell>
                </Row>
              ))}
            </Body>
          </Table>
        </TabPanel>
        <TabPanel>
          <Box padding="space.200">
            <Heading size="small">Active Members (Last 7 Days)</Heading>
            {team.map(member => (
              <Text key={member.accountId}>• {member.displayName}</Text>
            ))}
          </Box>
        </TabPanel>
      </Tabs>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);