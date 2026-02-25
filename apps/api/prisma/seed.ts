import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.competitorRank.deleteMany();
  await prisma.competitor.deleteMany();
  await prisma.rankHistory.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.report.deleteMany();
  await prisma.keyword.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create users
  const adminUser = await prisma.user.create({
    data: {
      id: 'admin-user-1',
      email: 'admin@demo.com',
      name: 'John Admin',
      role: 'ADMIN',
      password: hashedPassword,
      createdAt: new Date('2024-01-01'),
      lastLoginAt: new Date('2024-01-15'),
    },
  });

  const memberUser = await prisma.user.create({
    data: {
      id: 'member-user-1',
      email: 'member@demo.com',
      name: 'Jane Member',
      role: 'MEMBER',
      password: hashedPassword,
      createdAt: new Date('2024-01-02'),
      lastLoginAt: new Date('2024-01-14'),
    },
  });

  // Create additional users
  const users = [];
  const userNames = [
    'Alice Johnson', 'Bob Smith', 'Charlie Brown', 'Diana Wilson', 'Edward Davis',
    'Fiona Miller', 'George Garcia', 'Helen Rodriguez', 'Ivan Martinez', 'Julia Anderson',
    'Kevin Taylor', 'Laura Thomas', 'Michael Jackson', 'Nancy White', 'Oliver Harris',
    'Patricia Martin', 'Quinn Thompson', 'Rachel Garcia', 'Samuel Lee', 'Tina Walker',
    'Ulysses Hall', 'Victoria Allen', 'William Young', 'Xenia King', 'Yolanda Wright'
  ];

  for (let i = 0; i < 25; i++) {
    const user = await prisma.user.create({
      data: {
        id: `user-${i + 1}`,
        email: `user${i + 1}@example.com`,
        name: userNames[i],
        role: Math.random() > 0.7 ? 'ADMIN' : 'MEMBER',
        password: hashedPassword,
        createdAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
        lastLoginAt: Math.random() > 0.2 ? new Date(2024, 0, Math.floor(Math.random() * 15) + 1) : null,
      },
    });
    users.push(user);
  }

  // Create projects
  const projects = [];
  const projectData = [
    { name: 'E-commerce Store', domain: 'shop.example.com', searchEngine: 'GOOGLE', location: 'United States', language: 'en' },
    { name: 'Tech Blog', domain: 'techblog.io', searchEngine: 'GOOGLE', location: 'United Kingdom', language: 'en' },
    { name: 'Fitness App', domain: 'fitnesstracker.com', searchEngine: 'BING', location: 'Canada', language: 'en' },
    { name: 'Food Delivery', domain: 'quickeats.com', searchEngine: 'GOOGLE', location: 'Australia', language: 'en' },
    { name: 'Travel Guide', domain: 'wanderlust.travel', searchEngine: 'GOOGLE', location: 'Germany', language: 'de' },
    { name: 'Fashion Store', domain: 'stylehub.com', searchEngine: 'GOOGLE', location: 'France', language: 'fr' },
    { name: 'Learning Platform', domain: 'eduonline.org', searchEngine: 'GOOGLE', location: 'Spain', language: 'es' },
    { name: 'Real Estate', domain: 'propfinder.com', searchEngine: 'BING', location: 'Italy', language: 'it' },
    { name: 'Music Streaming', domain: 'tunestream.com', searchEngine: 'GOOGLE', location: 'Netherlands', language: 'nl' },
    { name: 'Gaming Portal', domain: 'gamezone.gg', searchEngine: 'GOOGLE', location: 'Sweden', language: 'sv' },
  ];

  for (let i = 0; i < 25; i++) {
    const projectInfo = projectData[i % projectData.length];
    const project = await prisma.project.create({
      data: {
        id: `project-${i + 1}`,
        name: `${projectInfo.name} ${i > 9 ? i + 1 : ''}`,
        domain: `${projectInfo.domain.split('.')[0]}${i > 9 ? i + 1 : ''}.${projectInfo.domain.split('.')[1]}`,
        searchEngine: projectInfo.searchEngine,
        location: projectInfo.location,
        language: projectInfo.language,
        userId: i < 10 ? adminUser.id : (i < 15 ? memberUser.id : users[i % users.length].id),
        createdAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
    projects.push(project);
  }

  // Create keywords
  const keywords = [];
  const keywordTerms = [
    'best running shoes', 'healthy recipes', 'web development', 'digital marketing',
    'machine learning', 'yoga classes', 'home decoration', 'travel insurance',
    'cryptocurrency trading', 'online education', 'mobile apps', 'cloud computing',
    'social media marketing', 'fitness tracker', 'organic food', 'electric cars',
    'remote work tools', 'sustainable fashion', 'video editing software', 'ai chatbots',
    'budget planning', 'meditation techniques', 'plant based diet', 'home workout',
    'freelance writing', 'data analysis', 'email marketing', 'content creation',
    'seo optimization', 'user experience', 'brand strategy', 'customer service',
    'project management', 'time management', 'stress relief', 'career development'
  ];

  for (let i = 0; i < 30; i++) {
    const keyword = await prisma.keyword.create({
      data: {
        id: `keyword-${i + 1}`,
        term: keywordTerms[i % keywordTerms.length],
        searchVolume: Math.floor(Math.random() * 10000) + 100,
        difficulty: Math.floor(Math.random() * 100) + 1,
        currentRank: Math.floor(Math.random() * 100) + 1,
        previousRank: Math.floor(Math.random() * 100) + 1,
        bestRank: Math.floor(Math.random() * 50) + 1,
        projectId: projects[i % projects.length].id,
        addedAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
    keywords.push(keyword);
  }

  // Create rank history
  for (let i = 0; i < 50; i++) {
    await prisma.rankHistory.create({
      data: {
        id: `rank-history-${i + 1}`,
        rank: Math.floor(Math.random() * 100) + 1,
        url: `https://example.com/page${i + 1}`,
        serpFeatures: JSON.stringify(['featured_snippet', 'people_also_ask', 'image_pack'][Math.floor(Math.random() * 3)]),
        deviceType: Math.random() > 0.5 ? 'DESKTOP' : 'MOBILE',
        keywordId: keywords[i % keywords.length].id,
        checkedAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
  }

  // Create competitors
  const competitors = [];
  const competitorDomains = [
    'competitor1.com', 'rival-site.net', 'market-leader.org', 'top-brand.co',
    'industry-giant.com', 'major-player.net', 'bigcompany.com', 'established-brand.org',
    'market-share.co', 'dominant-force.net', 'key-competitor.com', 'main-rival.org',
    'strong-player.co', 'significant-brand.net', 'important-competitor.com', 'notable-rival.org',
    'competitive-edge.co', 'market-position.net', 'business-rival.com', 'industry-leader.org',
    'major-competitor.co', 'strong-brand.net', 'key-player.com', 'main-competitor.org',
    'significant-rival.co', 'important-player.net', 'competitive-brand.com', 'market-rival.org'
  ];

  for (let i = 0; i < 25; i++) {
    const competitor = await prisma.competitor.create({
      data: {
        id: `competitor-${i + 1}`,
        domain: competitorDomains[i],
        name: `Competitor ${i + 1}`,
        isActive: Math.random() > 0.2,
        projectId: projects[i % projects.length].id,
        addedAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
    competitors.push(competitor);
  }

  // Create competitor ranks
  for (let i = 0; i < 40; i++) {
    await prisma.competitorRank.create({
      data: {
        id: `competitor-rank-${i + 1}`,
        keyword: keywordTerms[i % keywordTerms.length],
        rank: Math.floor(Math.random() * 100) + 1,
        url: `https://${competitorDomains[i % competitorDomains.length]}/page${i + 1}`,
        competitorId: competitors[i % competitors.length].id,
        checkedAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
  }

  // Create alerts
  const alertTypes = ['RANK_CHANGE', 'NEW_KEYWORD', 'COMPETITOR_CHANGE'];
  const alertConditions = ['rank_increased', 'rank_decreased', 'entered_top_10', 'dropped_from_top_10'];

  for (let i = 0; i < 30; i++) {
    await prisma.alert.create({
      data: {
        id: `alert-${i + 1}`,
        type: alertTypes[i % alertTypes.length],
        condition: alertConditions[i % alertConditions.length],
        threshold: Math.floor(Math.random() * 20) + 1,
        isActive: Math.random() > 0.3,
        lastTriggered: Math.random() > 0.5 ? new Date(2024, 0, Math.floor(Math.random() * 15) + 1) : null,
        userId: i < 15 ? adminUser.id : memberUser.id,
        keywordId: keywords[i % keywords.length].id,
      },
    });
  }

  // Create reports
  const reportTypes = ['RANKING', 'COMPETITOR', 'KEYWORD'];
  const scheduleTypes = ['DAILY', 'WEEKLY', 'MONTHLY'];

  for (let i = 0; i < 25; i++) {
    await prisma.report.create({
      data: {
        id: `report-${i + 1}`,
        name: `${reportTypes[i % reportTypes.length]} Report ${i + 1}`,
        type: reportTypes[i % reportTypes.length],
        schedule: scheduleTypes[i % scheduleTypes.length],
        recipients: JSON.stringify([`recipient${i + 1}@example.com`]),
        config: JSON.stringify({ 
          includeCharts: true, 
          dateRange: '30days', 
          metrics: ['rank', 'traffic', 'visibility'] 
        }),
        projectId: projects[i % projects.length].id,
        createdAt: new Date(2024, 0, Math.floor(Math.random() * 30) + 1),
      },
    });
  }

  console.log('✅ Demo data created successfully!');
  console.log('\n📋 Demo Credentials:');
  console.log('Admin User:');
  console.log('  Email: admin@demo.com');
  console.log('  Password: password123');
  console.log('  Role: ADMIN');
  console.log('\nMember User:');
  console.log('  Email: member@demo.com');
  console.log('  Password: password123');
  console.log('  Role: MEMBER');
  console.log(`\n📊 Created:`);
  console.log(`  - ${27} Users (including 2 demo users)`);
  console.log(`  - ${25} Projects`);
  console.log(`  - ${30} Keywords`);
  console.log(`  - ${50} Rank History entries`);
  console.log(`  - ${25} Competitors`);
  console.log(`  - ${40} Competitor Rank entries`);
  console.log(`  - ${30} Alerts`);
  console.log(`  - ${25} Reports`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });