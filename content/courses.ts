/**
 * PLACEHOLDER CONTENT – replace before launch.
 * 24 sample courses (3 per category) used to build and test the catalogue UI.
 * All courses are online and self-paced in Moodle.
 * Only lib/data may import this file.
 */
import type { Course } from '@/lib/types';

const CPD_PLACEHOLDER = 'Placeholder CPD body';

export const courses: Course[] = [
  /* ---------------- Mining, Oil and Gas ---------------- */
  {
    slug: 'introduction-to-the-oil-and-gas-industry',
    featured: true,
    title: 'Introduction to the Oil and Gas Industry',
    categorySlug: 'mining-oil-and-gas',
    summary:
      'A clear overview of the oil and gas value chain, from exploration to market, for people new to the industry.',
    overview: [
      '[Placeholder] This course gives participants a working picture of how the oil and gas industry operates, who the main players are and how projects move from discovery to production.',
      'Through short video lessons, case studies and self-check quizzes, participants learn the language of the industry and how commercial, technical and regulatory decisions fit together.',
    ],
    durationLabel: 'Approx. 12 hours',
    cpd: { hours: 21, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Describe the upstream, midstream and downstream sectors',
      'Explain how exploration and production licences work',
      'Understand the basics of oil and gas pricing',
      'Recognise the main roles in a project team',
    ],
    modules: [
      { heading: 'The industry at a glance', topics: ['Global supply and demand', 'Key organisations', 'Industry terminology'] },
      { heading: 'From exploration to production', topics: ['Geology basics', 'Drilling and completion', 'Field development'] },
      { heading: 'Commercial framework', topics: ['Licensing regimes', 'Contracts and fiscal terms', 'Markets and pricing'] },
    ],
    audience: ['New starters in the energy sector', 'Support staff in finance, HR, legal and IT', 'Suppliers and service providers'],
    trainerSlugs: ['amara-okafor'],
  },
  {
    slug: 'mine-planning-fundamentals',
    title: 'Mine Planning Fundamentals',
    categorySlug: 'mining-oil-and-gas',
    summary: 'Core principles of open-pit and underground mine planning, from resource model to production schedule.',
    overview: [
      '[Placeholder] Participants work through the full mine planning cycle, from interpreting a resource model to building a practical production schedule.',
      'The course balances theory with worked examples so that planners, engineers and managers share a common approach.',
    ],
    durationLabel: 'Approx. 20 hours',
    cpd: { hours: 35, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Interpret a block model and resource classification',
      'Design pit shells and stages at a conceptual level',
      'Build a simple life-of-mine schedule',
      'Identify key risks in a mine plan',
    ],
    modules: [
      { heading: 'Resources and reserves', topics: ['Block models', 'Reporting codes', 'Cut-off grades'] },
      { heading: 'Mine design', topics: ['Pit optimisation', 'Stage design', 'Underground layouts'] },
      { heading: 'Scheduling', topics: ['Production targets', 'Equipment constraints', 'Scenario testing'] },
    ],
    audience: ['Graduate mining engineers', 'Geologists moving into planning', 'Operations managers'],
    trainerSlugs: ['james-whitfield'],
  },
  {
    slug: 'upstream-project-cost-estimation',
    title: 'Upstream Project Cost Estimation',
    categorySlug: 'mining-oil-and-gas',
    summary: 'Methods for building, checking and presenting cost estimates for upstream energy projects.',
    overview: [
      '[Placeholder] This course explains how cost estimates are prepared at each project stage and how to judge whether an estimate is fit for a decision.',
      'Participants build estimates step by step and check them against common pitfalls.',
    ],
    durationLabel: 'Approx. 16 hours',
    learningOutcomes: [
      'Select the right estimating method for each project stage',
      'Build a structured cost breakdown',
      'Apply contingency and escalation sensibly',
      'Present an estimate with its assumptions and risks',
    ],
    modules: [
      { heading: 'Estimating basics', topics: ['Estimate classes', 'Cost breakdown structures', 'Benchmarks'] },
      { heading: 'Building the estimate', topics: ['Quantities and rates', 'Indirect costs', 'Contingency'] },
      { heading: 'Review and reporting', topics: ['Estimate reviews', 'Risk ranges', 'Communicating results'] },
    ],
    audience: ['Cost engineers and estimators', 'Project controls staff', 'Project managers'],
    trainerSlugs: ['amara-okafor', 'james-whitfield'],
  },

  /* ---------------- Technical and Vocational ---------------- */
  {
    slug: 'electrical-safety-awareness',
    title: 'Electrical Safety Awareness',
    categorySlug: 'technical-and-vocational',
    summary: 'Practical awareness of electrical hazards and safe work practices for non-electrical workers.',
    overview: [
      '[Placeholder] A practical course that helps workers recognise electrical hazards on site and respond safely.',
      'Interactive scenarios walk participants through isolation checks, permit steps and emergency responses.',
    ],
    durationLabel: 'Approx. 8 hours',
    cpd: { hours: 14, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Identify common electrical hazards',
      'Follow isolation and lockout steps',
      'Respond correctly to an electrical incident',
      'Know when to call a licensed electrician',
    ],
    modules: [
      { heading: 'Hazards', topics: ['Shock and arc flash', 'Damaged equipment', 'Wet environments'] },
      { heading: 'Safe systems of work', topics: ['Isolation and lockout', 'Permits to work', 'Testing for dead'] },
      { heading: 'Emergency response', topics: ['First response', 'Reporting', 'Lessons from incidents'] },
    ],
    audience: ['Site workers and operators', 'Maintenance helpers', 'Supervisors of mixed crews'],
    trainerSlugs: ['grace-mwangi'],
  },
  {
    slug: 'maintenance-planning-and-scheduling',
    title: 'Maintenance Planning and Scheduling',
    categorySlug: 'technical-and-vocational',
    summary: 'Plan and schedule maintenance work so crews spend more time on tools and less time waiting.',
    overview: [
      '[Placeholder] Participants learn a step-by-step approach to planning jobs, building weekly schedules and measuring schedule compliance.',
      'The course uses realistic work orders so the methods can be applied straight away.',
    ],
    durationLabel: 'Approx. 16 hours',
    learningOutcomes: [
      'Write a complete job plan',
      'Build and level a weekly schedule',
      'Track schedule compliance',
      'Work with operations to agree priorities',
    ],
    modules: [
      { heading: 'Planning', topics: ['Work identification', 'Job plans', 'Parts and kitting'] },
      { heading: 'Scheduling', topics: ['Weekly schedules', 'Resource levelling', 'Shutdown basics'] },
      { heading: 'Measuring results', topics: ['Key measures', 'Backlog management', 'Continuous improvement'] },
    ],
    audience: ['Maintenance planners and schedulers', 'Maintenance supervisors', 'Reliability engineers'],
    trainerSlugs: ['james-whitfield'],
  },
  {
    slug: 'hydraulics-for-technicians',
    title: 'Hydraulics for Technicians',
    categorySlug: 'technical-and-vocational',
    summary: 'How hydraulic systems work, how to read circuits and how to find faults safely.',
    overview: [
      '[Placeholder] A practical introduction to hydraulic components, circuit diagrams and systematic fault finding.',
      'Participants work through fault scenarios using circuit diagrams and simple test equipment.',
    ],
    durationLabel: 'Approx. 12 hours',
    learningOutcomes: [
      'Explain how pumps, valves and actuators work together',
      'Read standard hydraulic symbols and circuits',
      'Use a logical fault-finding method',
      'Work safely with stored hydraulic energy',
    ],
    modules: [
      { heading: 'Principles', topics: ['Pressure and flow', 'Fluids and filtration', 'Components'] },
      { heading: 'Circuits', topics: ['Symbols', 'Common circuits', 'Reading diagrams'] },
      { heading: 'Fault finding', topics: ['Test points', 'Common faults', 'Safe isolation'] },
    ],
    audience: ['Mechanical technicians', 'Mobile plant fitters', 'Apprentices in their final year'],
    trainerSlugs: ['james-whitfield'],
  },

  /* ---------------- Economics ---------------- */
  {
    slug: 'energy-economics-essentials',
    title: 'Energy Economics Essentials',
    categorySlug: 'economics',
    summary: 'The economic forces behind energy supply, demand, pricing and investment decisions.',
    overview: [
      '[Placeholder] This course introduces the economic ideas that shape energy markets and investment.',
      'Participants apply simple models to current market examples and discuss what drives prices.',
    ],
    durationLabel: 'Approx. 12 hours',
    cpd: { hours: 18, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Explain supply and demand in energy markets',
      'Understand the drivers of energy prices',
      'Compare fossil and renewable investment economics',
      'Interpret common energy market indicators',
    ],
    modules: [
      { heading: 'Market basics', topics: ['Supply and demand', 'Market structures', 'Elasticity'] },
      { heading: 'Pricing', topics: ['Oil and gas benchmarks', 'Electricity markets', 'Carbon pricing'] },
      { heading: 'Investment', topics: ['Cost of capital', 'Levelised cost', 'Policy effects'] },
    ],
    audience: ['Analysts and planners', 'Policy and regulatory staff', 'Commercial managers'],
    trainerSlugs: ['amara-okafor'],
  },
  {
    slug: 'resource-project-economic-evaluation',
    title: 'Resource Project Economic Evaluation',
    categorySlug: 'economics',
    summary: 'Build and test cash flow models to judge the value of mining and energy projects.',
    overview: [
      '[Placeholder] Participants build a discounted cash flow model from scratch and use it to compare project options.',
      'The course covers fiscal terms, sensitivity analysis and how to present results to decision makers.',
    ],
    durationLabel: 'Approx. 20 hours',
    cpd: { hours: 35, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Build a discounted cash flow model',
      'Apply royalties and taxes correctly',
      'Run sensitivity and scenario analysis',
      'Present economic results clearly',
    ],
    modules: [
      { heading: 'Cash flow modelling', topics: ['Model structure', 'Revenue and costs', 'Discounting'] },
      { heading: 'Fiscal terms', topics: ['Royalties', 'Tax', 'Production sharing'] },
      { heading: 'Decision analysis', topics: ['Sensitivities', 'Scenarios', 'Ranking options'] },
    ],
    audience: ['Project and commercial analysts', 'Engineers moving into commercial roles', 'Investment staff'],
    trainerSlugs: ['amara-okafor', 'priya-raman'],
  },
  {
    slug: 'commodity-markets-and-pricing',
    title: 'Commodity Markets and Pricing',
    categorySlug: 'economics',
    summary: 'How physical and financial commodity markets work and how prices are set.',
    overview: [
      '[Placeholder] A focused course on how commodities are traded, priced and hedged.',
      'Participants analyse price reports and simple hedging examples.',
    ],
    durationLabel: 'Approx. 8 hours',
    learningOutcomes: [
      'Describe physical and paper markets',
      'Read a price assessment report',
      'Understand basic hedging tools',
      'Identify the main sources of price risk',
    ],
    modules: [
      { heading: 'Markets', topics: ['Physical trading', 'Exchanges', 'Price reporting'] },
      { heading: 'Pricing', topics: ['Benchmarks', 'Differentials', 'Contract terms'] },
      { heading: 'Risk', topics: ['Futures and swaps', 'Hedging basics', 'Risk policies'] },
    ],
    audience: ['Commercial and marketing staff', 'Finance teams', 'Procurement specialists'],
    trainerSlugs: ['priya-raman'],
  },

  /* ---------------- Leadership and Management ---------------- */
  {
    slug: 'leading-high-performing-teams',
    featured: true,
    title: 'Leading High-Performing Teams',
    categorySlug: 'leadership-and-management',
    summary: 'Practical tools to build trust, set direction and get the best from your team.',
    overview: [
      '[Placeholder] This course helps managers build teams that are clear on goals, work well together and deliver results.',
      'Participants practise real conversations and leave with a personal action plan.',
    ],
    durationLabel: 'Approx. 12 hours',
    cpd: { hours: 21, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Set clear goals and expectations',
      'Give useful feedback',
      'Handle conflict early',
      'Adapt your leadership style to the situation',
    ],
    modules: [
      { heading: 'Foundations', topics: ['Team purpose', 'Roles and expectations', 'Building trust'] },
      { heading: 'Everyday leadership', topics: ['Feedback', 'Coaching conversations', 'Delegation'] },
      { heading: 'When it gets hard', topics: ['Conflict', 'Change', 'Underperformance'] },
    ],
    audience: ['New and experienced team leaders', 'Project managers', 'Technical specialists stepping into management'],
    trainerSlugs: ['grace-mwangi'],
  },
  {
    slug: 'frontline-supervisor-development',
    title: 'Frontline Supervisor Development',
    categorySlug: 'leadership-and-management',
    summary: 'Essential skills for supervisors who lead crews on site or on the shop floor.',
    overview: [
      '[Placeholder] A practical programme for supervisors covering planning, safety leadership, communication and team performance.',
      'Each module links directly to real situations supervisors face at work.',
    ],
    durationLabel: 'Approx. 16 hours',
    learningOutcomes: [
      'Run effective pre-start meetings',
      'Lead safety conversations with confidence',
      'Plan and allocate work fairly',
      'Manage performance day to day',
    ],
    modules: [
      { heading: 'The supervisor role', topics: ['Responsibilities', 'Moving from peer to leader', 'Time management'] },
      { heading: 'Leading the crew', topics: ['Communication', 'Safety leadership', 'Recognition'] },
      { heading: 'Getting results', topics: ['Planning work', 'Performance conversations', 'Problem solving'] },
    ],
    audience: ['Supervisors and leading hands', 'Shift managers', 'High-potential operators'],
    trainerSlugs: ['grace-mwangi'],
  },
  {
    slug: 'stakeholder-engagement-and-communication',
    title: 'Stakeholder Engagement and Communication',
    categorySlug: 'leadership-and-management',
    summary: 'Plan and run engagement with communities, regulators and partners.',
    overview: [
      '[Placeholder] Participants learn to map stakeholders, plan engagement and communicate clearly under pressure.',
      'Interactive scenarios and case studies build confidence for difficult conversations.',
    ],
    durationLabel: 'Approx. 8 hours',
    learningOutcomes: [
      'Map and prioritise stakeholders',
      'Write a simple engagement plan',
      'Communicate clearly in difficult situations',
      'Record and follow up commitments',
    ],
    modules: [
      { heading: 'Understanding stakeholders', topics: ['Mapping', 'Interests and influence', 'Social licence'] },
      { heading: 'Planning engagement', topics: ['Methods', 'Timing', 'Messages'] },
      { heading: 'Communicating well', topics: ['Listening', 'Difficult conversations', 'Following up'] },
    ],
    audience: ['Community and government relations staff', 'Project managers', 'Senior engineers'],
    trainerSlugs: ['grace-mwangi'],
  },

  /* ---------------- Finance ---------------- */
  {
    slug: 'financial-management-for-non-finance-managers',
    title: 'Financial Management for Non-Finance Managers',
    categorySlug: 'finance',
    summary: 'Read financial statements, understand budgets and make better financial decisions.',
    overview: [
      '[Placeholder] This course demystifies finance for managers who need to read reports, manage budgets and build business cases.',
      'No prior finance knowledge is needed.',
    ],
    durationLabel: 'Approx. 12 hours',
    cpd: { hours: 21, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Read the three main financial statements',
      'Understand how decisions affect profit and cash',
      'Prepare and monitor a budget',
      'Evaluate a simple investment case',
    ],
    modules: [
      { heading: 'Financial statements', topics: ['Profit and loss', 'Balance sheet', 'Cash flow'] },
      { heading: 'Budgets and costs', topics: ['Cost behaviour', 'Budgeting', 'Variance analysis'] },
      { heading: 'Decisions', topics: ['Investment appraisal', 'Business cases', 'Key ratios'] },
    ],
    audience: ['Managers with budget responsibility', 'Engineers and technical leads', 'Project managers'],
    trainerSlugs: ['priya-raman'],
  },
  {
    slug: 'joint-venture-accounting',
    title: 'Joint Venture Accounting',
    categorySlug: 'finance',
    summary: 'Accounting, billing and audit for joint ventures in the resources sector.',
    overview: [
      '[Placeholder] Participants learn how joint venture agreements shape accounting, cash calls, billing and audit.',
      'Worked examples follow a joint venture through a full accounting cycle.',
    ],
    durationLabel: 'Approx. 16 hours',
    learningOutcomes: [
      'Interpret the accounting procedure in a joint venture agreement',
      'Prepare cash calls and billings',
      'Allocate costs between partners',
      'Prepare for a joint venture audit',
    ],
    modules: [
      { heading: 'Joint venture basics', topics: ['Agreements', 'Operator and non-operator roles', 'Governance'] },
      { heading: 'Accounting cycle', topics: ['Cash calls', 'Billing', 'Cost allocation'] },
      { heading: 'Assurance', topics: ['Audit rights', 'Common disputes', 'Reporting'] },
    ],
    audience: ['Joint venture accountants', 'Finance managers', 'Commercial staff'],
    trainerSlugs: ['priya-raman'],
  },
  {
    slug: 'budgeting-and-cost-control',
    title: 'Budgeting and Cost Control',
    categorySlug: 'finance',
    summary: 'Build realistic budgets and keep project and operating costs on track.',
    overview: [
      '[Placeholder] A practical course on preparing budgets, tracking spend and forecasting the final cost.',
      'Participants use templates they can adapt for their own work.',
    ],
    durationLabel: 'Approx. 12 hours',
    learningOutcomes: [
      'Prepare a structured budget',
      'Track commitments and actual costs',
      'Forecast the final cost',
      'Report variances clearly',
    ],
    modules: [
      { heading: 'Budgeting', topics: ['Budget structure', 'Assumptions', 'Approvals'] },
      { heading: 'Control', topics: ['Commitments', 'Change control', 'Earned value basics'] },
      { heading: 'Reporting', topics: ['Forecasting', 'Variance reports', 'Dashboards'] },
    ],
    audience: ['Cost controllers', 'Project and operations managers', 'Finance business partners'],
    trainerSlugs: ['priya-raman'],
  },

  /* ---------------- Performance and Productivity ---------------- */
  {
    slug: 'lean-operations-fundamentals',
    title: 'Lean Operations Fundamentals',
    categorySlug: 'performance-and-productivity',
    summary: 'Find and remove waste in everyday operations using proven lean tools.',
    overview: [
      '[Placeholder] Participants learn the core lean principles and practise tools such as value stream mapping and 5S.',
      'Each participant identifies an improvement to test back at work.',
    ],
    durationLabel: 'Approx. 12 hours',
    learningOutcomes: [
      'Explain the main lean principles',
      'Map a value stream',
      'Identify and reduce waste',
      'Run a small improvement project',
    ],
    modules: [
      { heading: 'Lean thinking', topics: ['Value', 'Flow', 'The eight wastes'] },
      { heading: 'Tools', topics: ['Value stream mapping', '5S', 'Standard work'] },
      { heading: 'Making it stick', topics: ['Visual management', 'Daily huddles', 'Sustaining gains'] },
    ],
    audience: ['Operations staff', 'Team leaders', 'Improvement coordinators'],
    trainerSlugs: ['james-whitfield'],
  },
  {
    slug: 'kpi-design-and-performance-reporting',
    title: 'KPI Design and Performance Reporting',
    categorySlug: 'performance-and-productivity',
    summary: 'Choose the right measures and report performance in a way that drives action.',
    overview: [
      '[Placeholder] This course helps managers choose meaningful KPIs and design reports that people actually use.',
      'Participants redesign one of their own reports during the course.',
    ],
    durationLabel: 'Approx. 8 hours',
    learningOutcomes: [
      'Link KPIs to business goals',
      'Avoid common measurement traps',
      'Design clear performance reports',
      'Use reports to drive decisions',
    ],
    modules: [
      { heading: 'Choosing measures', topics: ['Leading and lagging', 'Targets', 'Data quality'] },
      { heading: 'Reporting', topics: ['Report design', 'Charts that work', 'Dashboards'] },
      { heading: 'Using results', topics: ['Review meetings', 'Actions', 'Accountability'] },
    ],
    audience: ['Managers and analysts', 'Business improvement staff', 'Reporting teams'],
    trainerSlugs: ['priya-raman'],
  },
  {
    slug: 'time-and-workload-management',
    title: 'Time and Workload Management',
    categorySlug: 'performance-and-productivity',
    summary: 'Plan your week, manage priorities and reduce overload.',
    overview: [
      '[Placeholder] A one-day course with simple, practical habits for managing time, email and competing priorities.',
    ],
    durationLabel: 'Approx. 4 hours',
    learningOutcomes: [
      'Prioritise work using a simple framework',
      'Plan a realistic week',
      'Reduce interruptions',
      'Say no constructively',
    ],
    modules: [
      { heading: 'Priorities', topics: ['Urgent and important', 'Goals', 'Weekly planning'] },
      { heading: 'Focus', topics: ['Interruptions', 'Email and meetings', 'Deep work'] },
    ],
    audience: ['Anyone managing a busy workload', 'New managers', 'Project staff'],
    trainerSlugs: ['grace-mwangi'],
  },

  /* ---------------- Health and Environment ---------------- */
  {
    slug: 'workplace-health-and-safety-leadership',
    title: 'Workplace Health and Safety Leadership',
    categorySlug: 'health-and-environment',
    summary: 'Lead a strong safety culture and meet your health and safety duties.',
    overview: [
      '[Placeholder] Participants explore what safety leadership looks like in practice and how to meet legal duties.',
      'Case studies show how leadership behaviour shapes safety outcomes.',
    ],
    durationLabel: 'Approx. 12 hours',
    cpd: { hours: 21, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Explain key health and safety duties',
      'Lead visible safety conversations',
      'Use risk management tools effectively',
      'Build a reporting culture',
    ],
    modules: [
      { heading: 'Duties', topics: ['Legal framework', 'Officer duties', 'Consultation'] },
      { heading: 'Leadership', topics: ['Safety culture', 'Field leadership', 'Recognition'] },
      { heading: 'Systems', topics: ['Risk assessment', 'Critical controls', 'Assurance'] },
    ],
    audience: ['Managers and supervisors', 'HSE professionals', 'Senior leaders'],
    trainerSlugs: ['grace-mwangi'],
  },
  {
    slug: 'environmental-management-systems',
    title: 'Environmental Management Systems',
    categorySlug: 'health-and-environment',
    summary: 'Set up and maintain an environmental management system that works in practice.',
    overview: [
      '[Placeholder] This course explains how an environmental management system is structured and how to keep it effective.',
      'Participants review sample procedures and audit findings.',
    ],
    durationLabel: 'Approx. 12 hours',
    learningOutcomes: [
      'Describe the structure of an environmental management system',
      'Identify environmental aspects and impacts',
      'Set objectives and monitor performance',
      'Prepare for an internal audit',
    ],
    modules: [
      { heading: 'System structure', topics: ['Policy', 'Planning', 'Documentation'] },
      { heading: 'Operations', topics: ['Aspects and impacts', 'Controls', 'Monitoring'] },
      { heading: 'Improvement', topics: ['Audits', 'Corrective actions', 'Management review'] },
    ],
    audience: ['Environmental officers', 'HSE coordinators', 'Site managers'],
    trainerSlugs: ['grace-mwangi'],
  },
  {
    slug: 'incident-investigation-and-root-cause-analysis',
    title: 'Incident Investigation and Root Cause Analysis',
    categorySlug: 'health-and-environment',
    summary: 'Investigate incidents thoroughly and find causes that prevent repeat events.',
    overview: [
      '[Placeholder] Participants practise a structured investigation method from first response to final report.',
      'Exercises use realistic incident scenarios.',
    ],
    durationLabel: 'Approx. 8 hours',
    learningOutcomes: [
      'Secure a scene and gather evidence',
      'Interview witnesses fairly',
      'Use a structured root cause method',
      'Write practical corrective actions',
    ],
    modules: [
      { heading: 'Preparing', topics: ['Scene management', 'Evidence', 'Investigation teams'] },
      { heading: 'Analysis', topics: ['Timelines', 'Root cause methods', 'Human factors'] },
      { heading: 'Reporting', topics: ['Findings', 'Corrective actions', 'Sharing lessons'] },
    ],
    audience: ['Supervisors and team leaders', 'HSE advisers', 'Incident investigators'],
    trainerSlugs: ['grace-mwangi'],
  },

  /* ---------------- Maritime ---------------- */
  {
    slug: 'port-operations-management',
    title: 'Port Operations Management',
    categorySlug: 'maritime',
    summary: 'How modern ports plan berths, handle cargo and manage performance.',
    overview: [
      '[Placeholder] This course covers the main functions of a port and how they work together to move cargo efficiently.',
      'Participants analyse port performance data and plan improvements.',
    ],
    durationLabel: 'Approx. 16 hours',
    cpd: { hours: 28, accreditedBy: CPD_PLACEHOLDER },
    learningOutcomes: [
      'Describe the main port functions',
      'Plan berth and yard use',
      'Measure port performance',
      'Identify common bottlenecks',
    ],
    modules: [
      { heading: 'Port basics', topics: ['Port types', 'Governance', 'Stakeholders'] },
      { heading: 'Operations', topics: ['Berth planning', 'Cargo handling', 'Yard management'] },
      { heading: 'Performance', topics: ['Key measures', 'Bottlenecks', 'Improvement'] },
    ],
    audience: ['Port and terminal staff', 'Logistics managers', 'Shipping agents'],
    trainerSlugs: ['tom-brennan'],
  },
  {
    slug: 'marine-logistics-and-chartering',
    title: 'Marine Logistics and Chartering',
    categorySlug: 'maritime',
    summary: 'Charter types, freight markets and how to manage marine logistics costs.',
    overview: [
      '[Placeholder] Participants learn how ships are chartered, how freight is priced and how to manage logistics risk.',
    ],
    durationLabel: 'Approx. 12 hours',
    learningOutcomes: [
      'Compare voyage, time and bareboat charters',
      'Understand freight market drivers',
      'Read key charter party clauses',
      'Manage demurrage risk',
    ],
    modules: [
      { heading: 'Shipping markets', topics: ['Vessel types', 'Freight markets', 'Brokers'] },
      { heading: 'Chartering', topics: ['Charter types', 'Charter parties', 'Laytime'] },
      { heading: 'Logistics', topics: ['Scheduling', 'Costs', 'Risk'] },
    ],
    audience: ['Commercial and logistics staff', 'Traders and schedulers', 'Procurement teams'],
    trainerSlugs: ['tom-brennan'],
  },
  {
    slug: 'offshore-safety-induction',
    title: 'Offshore Safety Induction',
    categorySlug: 'maritime',
    summary: 'Core safety knowledge for people preparing to work offshore.',
    overview: [
      '[Placeholder] A practical induction to offshore hazards, permits, emergency response and life on an installation.',
    ],
    durationLabel: 'Approx. 8 hours',
    learningOutcomes: [
      'Recognise major offshore hazards',
      'Follow permit and isolation systems',
      'Respond to alarms and musters',
      'Understand life and conduct offshore',
    ],
    modules: [
      { heading: 'Hazards', topics: ['Process hazards', 'Lifting', 'Working at height'] },
      { heading: 'Emergencies', topics: ['Alarms', 'Muster', 'Evacuation'] },
    ],
    audience: ['New offshore workers', 'Visiting contractors', 'Onshore staff who travel offshore'],
    trainerSlugs: ['tom-brennan'],
  },
];
