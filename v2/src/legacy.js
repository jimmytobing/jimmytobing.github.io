// Derived from the original checklist migration rules in index.html. Read-only projection.
const groups = [
	{
		key: "group-v4-day1",
		members: [
			"13-0",
			"13-1",
			"13-2",
			"13-3",
			"13-4",
			"14-0",
			"14-1",
			"14-101",
			"14-2",
		],
		prior: [],
		tasks: [
			"s13-0-0",
			"s13-0-1",
			"s13-0-2",
			"s13-0-3",
			"s13-1-0",
			"s13-1-1",
			"s13-1-2",
			"s13-2-0",
			"s13-2-1",
			"s13-2-2",
			"s13-3-0",
			"s13-3-1",
			"s13-3-2",
			"s13-3-3",
			"s13-3-4",
			"s13-3-5",
			"s13-3-6",
			"s13-4-0",
			"s13-4-1",
			"s13-4-2",
			"s13-4-3",
			"s13-4-4",
			"s13-4-5",
			"s14-0-0",
			"s14-0-1",
			"s14-0-2",
			"s14-0-3",
			"s14-1-0",
			"s14-1-1",
			"s14-1-2",
			"s14-101-0",
			"s14-2-0",
		],
	},
	{
		key: "group-v4-14-4",
		members: ["14-2", "14-3", "14-4"],
		prior: [],
		tasks: [
			"s14-2-1",
			"s14-2-1-detail1",
			"s14-3-0",
			"s14-3-1",
			"s14-3-2",
			"s14-3-3",
			"s14-3-3-sub1",
			"s14-3-3-sub2",
			"s14-4-0",
			"s14-4-1",
		],
	},
	{
		key: "14-102",
		members: [],
		prior: [],
		tasks: ["s14-102-0", "s14-102-1"],
	},
	{
		key: "group-v3-14-6",
		members: ["14-5", "14-6"],
		prior: [
			{
				key: "group-14-6",
				members: ["14-5", "14-6"],
			},
		],
		tasks: [
			"s14-5-0",
			"s14-5-0-sub1",
			"s14-5-1",
			"s14-5-1-sub1",
			"s14-5-2",
			"s14-6-0",
			"s14-6-1",
		],
	},
	{
		key: "14-7",
		members: [],
		prior: [],
		tasks: ["s14-7-0", "s14-7-1", "s14-7-1-sub1"],
	},
	{
		key: "14-8",
		members: [],
		prior: [],
		tasks: ["s14-8-0", "s14-8-1"],
	},
	{
		key: "14-9",
		members: [],
		prior: [],
		tasks: ["s14-9-0", "s14-9-1"],
	},
	{
		key: "14-10",
		members: [],
		prior: [],
		tasks: ["s14-10-0", "s14-10-1"],
	},
	{
		key: "14-11",
		members: [],
		prior: [],
		tasks: ["s14-11-0", "s14-11-1"],
	},
	{
		key: "14-12",
		members: [],
		prior: [],
		tasks: ["s14-12-0"],
	},
	{
		key: "14-103",
		members: [],
		prior: [],
		tasks: ["s14-103-0", "s14-103-1"],
	},
	{
		key: "14-104",
		members: [],
		prior: [],
		tasks: ["s14-104-0", "s14-104-1", "s14-104-1-sub1"],
	},
	{
		key: "14-13",
		members: [],
		prior: [],
		tasks: ["s14-13-0", "s14-13-1"],
	},
	{
		key: "group-v3-14-105",
		members: ["14-14", "14-105"],
		prior: [
			{
				key: "14-14",
				members: ["14-14"],
			},
			{
				key: "14-105",
				members: ["14-105"],
			},
		],
		tasks: [
			"s14-14-0",
			"s14-14-1",
			"s14-14-2",
			"s14-14-3",
			"s14-105-0",
			"s14-105-1",
		],
	},
	{
		key: "14-106",
		members: [],
		prior: [],
		tasks: ["s14-106-0", "s14-106-1"],
	},
	{
		key: "group-v3-14-16",
		members: ["14-15", "14-16"],
		prior: [
			{
				key: "group-14-16",
				members: ["14-15", "14-16"],
			},
		],
		tasks: ["s14-15-0", "s14-15-1", "s14-15-1-sub1", "s14-16-1"],
	},
	{
		key: "14-17",
		members: [],
		prior: [],
		tasks: ["s14-17-0", "s14-17-1", "s14-17-2"],
	},
	{
		key: "14-18",
		members: [],
		prior: [],
		tasks: ["s14-18-0", "s14-18-1"],
	},
	{
		key: "14-19",
		members: [],
		prior: [],
		tasks: ["s14-19-0", "s14-19-1"],
	},
	{
		key: "14-20",
		members: [],
		prior: [],
		tasks: ["s14-20-0", "s14-20-1"],
	},
	{
		key: "group-v3-15-4",
		members: ["14-21", "15-0", "15-1", "15-2", "15-3", "15-4"],
		prior: [
			{
				key: "group-15-0",
				members: ["14-21", "15-0"],
			},
			{
				key: "group-15-4",
				members: ["15-1", "15-2", "15-3", "15-4"],
			},
		],
		tasks: [
			"s14-21-0",
			"s14-21-1",
			"s14-21-2",
			"s14-21-2-sub1",
			"s14-21-3",
			"s14-21-booking",
			"s15-0-0",
			"s15-1-0",
			"s15-1-1",
			"s15-1-2",
			"s15-1-3",
			"s15-1-4",
			"s15-2-1",
			"s15-3-0",
			"s15-3-2",
			"s15-4-1",
		],
	},
	{
		key: "15-101",
		members: [],
		prior: [],
		tasks: ["s15-101-0", "s15-101-1"],
	},
	{
		key: "15-5",
		members: [],
		prior: [],
		tasks: ["s15-5-0", "s15-5-1"],
	},
	{
		key: "15-6",
		members: [],
		prior: [],
		tasks: ["s15-6-0", "s15-6-1"],
	},
	{
		key: "15-7",
		members: [],
		prior: [],
		tasks: ["s15-7-0", "s15-7-1"],
	},
	{
		key: "15-8",
		members: [],
		prior: [],
		tasks: ["s15-8-0", "s15-8-1", "s15-8-2"],
	},
	{
		key: "15-9",
		members: [],
		prior: [],
		tasks: ["s15-9-0", "s15-9-1", "s15-9-2"],
	},
	{
		key: "group-v3-15-11",
		members: ["15-10", "15-11"],
		prior: [
			{
				key: "15-10",
				members: ["15-10"],
			},
			{
				key: "15-11",
				members: ["15-11"],
			},
		],
		tasks: ["s15-10-0", "s15-11-1"],
	},
	{
		key: "group-v3-15-15",
		members: ["15-12", "15-13", "15-14", "15-15"],
		prior: [
			{
				key: "group-15-15",
				members: ["15-12", "15-13", "15-14", "15-15"],
			},
		],
		tasks: ["s15-12-0", "s15-13-0", "s15-14-0", "s15-15-0", "s15-15-1"],
	},
	{
		key: "group-v3-16-2",
		members: ["15-16", "16-0", "16-1", "16-2"],
		prior: [
			{
				key: "group-16-0",
				members: ["15-16", "16-0"],
			},
			{
				key: "group-16-2",
				members: ["16-1", "16-2"],
			},
		],
		tasks: [
			"s15-16-0",
			"s15-16-3",
			"s16-0-0",
			"s16-1-0",
			"s16-1-1",
			"s16-1-2",
			"s16-1-4",
			"s16-2-0",
			"s16-2-1",
		],
	},
	{
		key: "16-101",
		members: [],
		prior: [],
		tasks: ["s16-101-0", "s16-101-1"],
	},
	{
		key: "group-v3-16-4",
		members: ["16-3", "16-4"],
		prior: [
			{
				key: "group-16-4",
				members: ["16-3", "16-4"],
			},
		],
		tasks: ["s16-3-0", "s16-3-3", "s16-4-1"],
	},
	{
		key: "16-5",
		members: [],
		prior: [],
		tasks: ["s16-5-0", "s16-5-1"],
	},
	{
		key: "16-6",
		members: [],
		prior: [],
		tasks: ["s16-6-0", "s16-6-1", "s16-6-1-sub1"],
	},
	{
		key: "16-7",
		members: [],
		prior: [],
		tasks: ["s16-7-0", "s16-7-1"],
	},
	{
		key: "16-8",
		members: [],
		prior: [],
		tasks: ["s16-8-0", "s16-8-1"],
	},
	{
		key: "16-9",
		members: [],
		prior: [],
		tasks: ["s16-9-0", "s16-9-1"],
	},
	{
		key: "16-10",
		members: [],
		prior: [],
		tasks: ["s16-10-0", "s16-10-1"],
	},
	{
		key: "group-v3-16-12",
		members: ["16-11", "16-12"],
		prior: [
			{
				key: "group-16-12",
				members: ["16-11", "16-12"],
			},
		],
		tasks: ["s16-11-0", "s16-11-1", "s16-11-3", "s16-12-1"],
	},
	{
		key: "16-102",
		members: [],
		prior: [],
		tasks: ["s16-102-0", "s16-102-1"],
	},
	{
		key: "16-13",
		members: [],
		prior: [],
		tasks: ["s16-13-0", "s16-13-1"],
	},
	{
		key: "16-14",
		members: [],
		prior: [],
		tasks: ["s16-14-0", "s16-14-1", "s16-14-3", "s16-14-4"],
	},
	{
		key: "16-15",
		members: [],
		prior: [],
		tasks: ["s16-15-0", "s16-15-2", "s16-15-4"],
	},
	{
		key: "group-v3-16-17",
		members: ["16-16", "16-17"],
		prior: [
			{
				key: "group-16-17",
				members: ["16-16", "16-17"],
			},
		],
		tasks: ["s16-16-0", "s16-16-1-sub1", "s16-17-1", "s16-17-1-sub1"],
	},
	{
		key: "16-18",
		members: [],
		prior: [],
		tasks: ["s16-18-0", "s16-18-1"],
	},
	{
		key: "16-19",
		members: [],
		prior: [],
		tasks: ["s16-19-0", "s16-19-1-sub1"],
	},
	{
		key: "16-103",
		members: [],
		prior: [],
		tasks: ["s16-103-0", "s16-103-1"],
	},
	{
		key: "group-v3-17-2",
		members: ["16-20", "17-0", "17-1", "17-2"],
		prior: [
			{
				key: "group-17-0",
				members: ["16-20", "17-0"],
			},
			{
				key: "group-17-2",
				members: ["17-1", "17-2"],
			},
		],
		tasks: [
			"s16-20-0",
			"s16-20-3",
			"s16-20-booking",
			"s17-0-0",
			"s17-1-0",
			"s17-1-1",
			"s17-2-0",
			"s17-2-1",
		],
	},
	{
		key: "17-3",
		members: [],
		prior: [],
		tasks: ["s17-3-0", "s17-3-1"],
	},
	{
		key: "17-4",
		members: [],
		prior: [],
		tasks: ["s17-4-0", "s17-4-1"],
	},
	{
		key: "17-5",
		members: [],
		prior: [],
		tasks: ["s17-5-0", "s17-5-1"],
	},
	{
		key: "17-6",
		members: [],
		prior: [],
		tasks: ["s17-6-0", "s17-6-1"],
	},
	{
		key: "group-v3-17-8",
		members: ["17-7", "17-8"],
		prior: [
			{
				key: "group-17-8",
				members: ["17-7", "17-8"],
			},
		],
		tasks: ["s17-7-0", "s17-7-1", "s17-8-0", "s17-8-1"],
	},
	{
		key: "17-9",
		members: [],
		prior: [],
		tasks: ["s17-9-0", "s17-9-1"],
	},
	{
		key: "17-10",
		members: [],
		prior: [],
		tasks: ["s17-10-0", "s17-10-1"],
	},
	{
		key: "17-101",
		members: [],
		prior: [],
		tasks: ["s17-101-0", "s17-101-1", "s17-101-1-sub1"],
	},
	{
		key: "17-11",
		members: [],
		prior: [],
		tasks: ["s17-11-0", "s17-11-1"],
	},
	{
		key: "group-v3-17-13",
		members: ["17-12", "17-13"],
		prior: [
			{
				key: "group-17-13",
				members: ["17-12", "17-13"],
			},
		],
		tasks: ["s17-12-0", "s17-12-3", "s17-13-0", "s17-13-1"],
	},
	{
		key: "17-14",
		members: [],
		prior: [],
		tasks: ["s17-14-0", "s17-14-1"],
	},
	{
		key: "17-15",
		members: [],
		prior: [],
		tasks: ["s17-15-0", "s17-15-1"],
	},
	{
		key: "17-16",
		members: [],
		prior: [],
		tasks: ["s17-16-0", "s17-16-1"],
	},
	{
		key: "17-102",
		members: [],
		prior: [],
		tasks: ["s17-102-0", "s17-102-1", "s17-102-1-sub1"],
	},
	{
		key: "17-17",
		members: [],
		prior: [],
		tasks: ["s17-17-0", "s17-17-1"],
	},
	{
		key: "group-v3-17-20",
		members: ["17-18", "17-19", "17-20"],
		prior: [
			{
				key: "group-17-20",
				members: ["17-18", "17-19", "17-20"],
			},
		],
		tasks: ["s17-18-0", "s17-18-1", "s17-19-0", "s17-19-2", "s17-20-1"],
	},
	{
		key: "17-21",
		members: [],
		prior: [],
		tasks: ["s17-21-0", "s17-21-1"],
	},
	{
		key: "17-22",
		members: [],
		prior: [],
		tasks: ["s17-22-0", "s17-22-1"],
	},
	{
		key: "17-103",
		members: [],
		prior: [],
		tasks: ["s17-103-0", "s17-103-1"],
	},
	{
		key: "17-23",
		members: [],
		prior: [],
		tasks: ["s17-23-0", "s17-23-1", "s17-23-1-sub1"],
	},
	{
		key: "17-104",
		members: [],
		prior: [],
		tasks: ["s17-104-0", "s17-104-1"],
	},
	{
		key: "group-v3-17-25",
		members: ["17-24", "17-25"],
		prior: [
			{
				key: "group-17-25",
				members: ["17-24", "17-25"],
			},
		],
		tasks: [
			"s17-24-0",
			"s17-24-3",
			"s17-25-0",
			"s17-25-1",
			"s17-25-1-sub1",
		],
	},
	{
		key: "group-v3-18-2",
		members: ["17-26", "18-0", "18-1", "18-101", "18-2"],
		prior: [
			{
				key: "group-18-1",
				members: ["17-26", "18-0", "18-1"],
			},
			{
				key: "18-101",
				members: ["18-101"],
			},
			{
				key: "18-2",
				members: ["18-2"],
			},
		],
		tasks: [
			"s17-26-0",
			"s17-26-1",
			"s17-26-3",
			"s17-26-booking",
			"s18-0-0",
			"s18-0-1",
			"s18-1-0",
			"s18-1-1",
			"s18-1-2",
			"s18-1-3",
			"s18-1-4",
			"s18-101-0",
			"s18-101-1",
			"s18-2-0",
			"s18-2-1",
		],
	},
	{
		key: "18-102",
		members: [],
		prior: [],
		tasks: ["s18-102-0", "s18-102-1"],
	},
	{
		key: "18-3",
		members: [],
		prior: [],
		tasks: ["s18-3-0", "s18-3-1"],
	},
	{
		key: "18-4",
		members: [],
		prior: [],
		tasks: ["s18-4-0", "s18-4-1"],
	},
	{
		key: "18-5",
		members: [],
		prior: [],
		tasks: ["s18-5-0", "s18-5-1"],
	},
	{
		key: "18-103",
		members: [],
		prior: [],
		tasks: ["s18-103-0", "s18-103-1"],
	},
	{
		key: "group-v3-18-7",
		members: ["18-6", "18-7"],
		prior: [
			{
				key: "group-18-7",
				members: ["18-6", "18-7"],
			},
		],
		tasks: ["s18-6-0", "s18-6-1", "s18-7-0", "s18-7-1"],
	},
	{
		key: "18-8",
		members: [],
		prior: [],
		tasks: ["s18-8-0", "s18-8-1"],
	},
	{
		key: "group-v3-18-105",
		members: ["18-9", "18-104", "18-10", "18-105"],
		prior: [
			{
				key: "18-9",
				members: ["18-9"],
			},
			{
				key: "18-104",
				members: ["18-104"],
			},
			{
				key: "18-10",
				members: ["18-10"],
			},
			{
				key: "18-105",
				members: ["18-105"],
			},
		],
		tasks: [
			"s18-9-0",
			"s18-104-1",
			"s18-104-2",
			"s18-10-0",
			"s18-10-1",
			"s18-105-0",
			"s18-105-1",
		],
	},
	{
		key: "18-11",
		members: [],
		prior: [],
		tasks: ["s18-11-0", "s18-11-1-sub1"],
	},
	{
		key: "18-106",
		members: [],
		prior: [],
		tasks: ["s18-106-0", "s18-106-1"],
	},
	{
		key: "18-12",
		members: [],
		prior: [],
		tasks: ["s18-12-0"],
	},
	{
		key: "18-13",
		members: [],
		prior: [],
		tasks: ["s18-13-0", "s18-13-1"],
	},
	{
		key: "group-v5-18-evening",
		members: ["18-14", "18-107", "18-15"],
		prior: [],
		tasks: [
			"s18-14-0",
			"s18-14-1",
			"s18-14-2",
			"s18-14-3",
			"s18-tax-h1",
			"s18-107-1",
			"s18-107-2",
			"s18-15-0",
			"s18-15-1",
			"s18-15-2",
			"s18-15-3",
			"s18-15-booking",
		],
	},
	{
		key: "group-v5-19-8",
		members: [
			"19-0",
			"19-101",
			"19-1",
			"19-2",
			"19-102",
			"19-103",
			"19-3",
			"19-4",
			"19-5",
			"19-6",
			"19-7",
			"19-8",
		],
		prior: [],
		tasks: [
			"s19-0-0",
			"s19-101-0",
			"s19-1-0",
			"s19-1-2",
			"s19-2-0",
			"s19-2-1",
			"s19-102-1",
			"s19-3-0",
			"s19-4-0",
			"s19-4-1",
			"s19-4-boarding",
			"s19-5-0",
			"s19-5-1",
			"s19-5-2",
			"s19-5-3",
			"s19-5-4",
			"s19-6-0",
			"s19-6-1",
			"s19-7-0",
			"s19-7-1",
			"s19-8-0",
			"s19-8-1",
		],
	},
	{
		key: "19-104",
		members: [],
		prior: [],
		tasks: ["s19-104-0", "s19-104-1"],
	},
	{
		key: "19-9",
		members: [],
		prior: [],
		tasks: ["s19-9-0", "s19-9-1"],
	},
	{
		key: "group-v3-19-105",
		members: ["19-10", "19-105"],
		prior: [
			{
				key: "19-10",
				members: ["19-10"],
			},
			{
				key: "19-105",
				members: ["19-105"],
			},
		],
		tasks: ["s19-10-0", "s19-10-2", "s19-10-3", "s19-10-5", "s19-105-0"],
	},
	{
		key: "19-11",
		members: [],
		prior: [],
		tasks: ["s19-11-0", "s19-11-1"],
	},
	{
		key: "19-12",
		members: [],
		prior: [],
		tasks: ["s19-12-0", "s19-12-1"],
	},
	{
		key: "19-13",
		members: [],
		prior: [],
		tasks: ["s19-13-0", "s19-13-1"],
	},
	{
		key: "19-14",
		members: [],
		prior: [],
		tasks: ["s19-14-0", "s19-14-1"],
	},
	{
		key: "19-15",
		members: [],
		prior: [],
		tasks: ["s19-15-0", "s19-15-1"],
	},
	{
		key: "19-16",
		members: [],
		prior: [],
		tasks: ["s19-16-0", "s19-16-1"],
	},
	{
		key: "19-17",
		members: [],
		prior: [],
		tasks: ["s19-17-0", "s19-17-1"],
	},
	{
		key: "19-18",
		members: [],
		prior: [],
		tasks: ["s19-18-0", "s19-18-1"],
	},
	{
		key: "group-v3-19-20",
		members: ["19-19", "19-20"],
		prior: [
			{
				key: "group-19-20",
				members: ["19-19", "19-20"],
			},
		],
		tasks: ["s19-19-0", "s19-20-0"],
	},
	{
		key: "19-106",
		members: [],
		prior: [],
		tasks: ["s19-106-0", "s19-106-1"],
	},
	{
		key: "group-v3-19-22",
		members: ["19-21", "19-22"],
		prior: [
			{
				key: "group-19-22",
				members: ["19-21", "19-22"],
			},
		],
		tasks: ["s19-21-0", "s19-21-3", "s19-22-1"],
	},
	{
		key: "19-107",
		members: [],
		prior: [],
		tasks: ["s19-107-0", "s19-107-1"],
	},
	{
		key: "group-v3-20-0",
		members: ["19-23", "19-24", "19-108", "20-0"],
		prior: [
			{
				key: "group-19-24",
				members: ["19-23", "19-24"],
			},
			{
				key: "19-108",
				members: ["19-108"],
			},
			{
				key: "20-0",
				members: ["20-0"],
			},
		],
		tasks: [
			"s19-23-0",
			"s19-24-0",
			"s19-24-1",
			"s19-108-0",
			"s19-108-booking",
			"s20-0-0",
			"s20-0-1",
		],
	},
	{
		key: "group-v3-20-5",
		members: ["20-1", "20-2", "20-3", "20-4", "20-5"],
		prior: [
			{
				key: "group-20-5",
				members: ["20-1", "20-2", "20-3", "20-4", "20-5"],
			},
		],
		tasks: [
			"s20-1-0",
			"s20-1-1",
			"s20-1-2",
			"s20-2-1",
			"s20-3-0",
			"s20-3-1",
			"s20-4-0",
			"s20-4-1",
			"s20-4-2",
			"s20-5-0",
			"s20-5-1",
		],
	},
];
const aliases = {
	"s13-2-0": ["s13-2-0", "s13-2-0-sub1"],
	"s13-3-6": ["s13-3-6", "s13-3-6-sub1", "s13-3-7"],
	"s13-4-0": ["s13-4-0", "s13-4-0-sub1"],
	"s13-4-2": ["s13-4-2", "s13-4-2-sub1"],
	"s13-4-4": ["s13-4-4", "s13-4-4-sub1"],
	"s14-0-0": ["s14-0-0", "s14-0-0-sub1"],
	"s14-101-0": [
		"s14-101-0",
		"s14-101-0-sub1",
		"s14-101-1",
		"s14-101-1-detail1",
	],
	"s14-3-2": ["s14-3-2", "s14-3-2-sub1", "s14-3-2-sub2"],
	"s14-5-1": ["s14-5-1", "s14-5-1-detail1"],
	"s14-6-1": ["s14-6-1", "s14-6-1-sub1"],
	"s14-12-0": ["s14-12-0", "s14-12-1"],
	"s14-13-1": ["s14-13-1", "s14-13-1-sub1"],
	"s14-106-1": ["s14-106-1", "s14-106-1-sub1"],
	"s14-15-1-sub1": ["s14-15-1-sub1", "s14-16-0"],
	"s14-16-1": ["s14-16-1", "s14-16-2"],
	"s14-17-0": ["s14-17-0", "s14-17-0-sub1"],
	"s14-19-1": ["s14-19-1", "s14-19-1-sub1"],
	"s15-0-0": ["s15-0-0", "s15-0-1"],
	"s15-1-4": ["s15-1-4", "s15-2-0"],
	"s15-2-1": ["s15-2-1", "s15-2-1-sub1", "s15-2-1-sub2"],
	"s15-3-0": ["s15-3-0", "s15-3-1"],
	"s15-3-2": ["s15-3-2", "s15-3-2-detail1", "s15-4-0"],
	"s15-4-1": ["s15-4-1", "s15-4-1-sub1"],
	"s15-8-1": ["s15-8-1", "s15-8-1-sub1"],
	"s15-9-2": ["s15-9-2", "s15-9-2-sub1"],
	"s15-10-0": ["s15-10-0", "s15-11-0"],
	"s15-11-1": ["s15-11-1", "s15-11-1-sub1"],
	"s15-13-0": ["s15-13-0", "s15-13-1"],
	"s15-14-0": ["s15-14-0", "s15-14-1", "s15-14-2"],
	"s15-16-0": ["s15-16-0", "s15-16-1", "s15-16-2"],
	"s16-0-0": ["s16-0-0", "s16-0-1"],
	"s16-1-2": ["s16-1-2", "s16-1-3"],
	"s16-3-0": ["s16-3-0", "s16-3-1", "s16-3-2"],
	"s16-3-3": ["s16-3-3", "s16-4-0"],
	"s16-10-1": ["s16-10-1", "s16-10-1-sub1"],
	"s16-11-1": ["s16-11-1", "s16-11-2"],
	"s16-11-3": ["s16-11-3", "s16-12-0"],
	"s16-14-1": ["s16-14-1", "s16-14-2"],
	"s16-15-0": ["s16-15-0", "s16-15-1"],
	"s16-15-2": ["s16-15-2", "s16-15-3"],
	"s16-16-0": ["s16-16-0", "s16-16-1"],
	"s16-16-1-sub1": ["s16-16-1-sub1", "s16-17-0"],
	"s16-19-0": ["s16-19-0", "s16-19-1"],
	"s16-20-0": ["s16-20-0", "s16-20-1", "s16-20-2"],
	"s17-0-0": ["s17-0-0", "s17-0-1"],
	"s17-1-1": ["s17-1-1", "s17-1-2", "s17-1-3"],
	"s17-3-1": ["s17-3-1", "s17-3-1-sub1"],
	"s17-7-1": ["s17-7-1", "s17-7-2", "s17-7-3"],
	"s17-12-0": ["s17-12-0", "s17-12-1", "s17-12-2"],
	"s17-19-0": ["s17-19-0", "s17-19-1"],
	"s17-19-2": ["s17-19-2", "s17-20-0"],
	"s17-24-0": ["s17-24-0", "s17-24-1", "s17-24-2"],
	"s17-26-1": ["s17-26-1", "s17-26-2"],
	"s18-9-0": ["s18-9-0", "s18-9-1", "s18-104-0"],
	"s18-11-0": ["s18-11-0", "s18-11-1"],
	"s18-12-0": ["s18-12-0", "s18-12-1"],
	"s18-14-1": ["s18-14-1", "s18-14-1-sub1"],
	"s18-14-3": ["s18-14-3", "s18-107-0"],
	"s19-0-0": ["s19-0-0", "s19-0-1"],
	"s19-101-0": ["s19-101-0", "s19-101-0-sub1", "s19-101-1", "s19-101-1-sub1"],
	"s19-1-0": ["s19-1-0", "s19-1-1"],
	"s19-2-1": ["s19-2-1", "s19-102-0"],
	"s19-102-1": ["s19-102-1", "s19-103-0", "s19-103-1"],
	"s19-3-0": [
		"s19-3-0",
		"s19-3-0-sub1",
		"s19-3-1",
		"s19-3-1-sub1",
		"s19-3-1-sub2",
	],
	"s19-10-0": ["s19-10-0", "s19-10-1"],
	"s19-10-3": ["s19-10-3", "s19-10-4"],
	"s19-17-1": ["s19-17-1", "s19-17-1-sub1"],
	"s19-18-1": ["s19-18-1", "s19-18-1-sub1", "s19-18-1-sub2"],
	"s19-19-0": ["s19-19-0", "s19-19-0-sub1"],
	"s19-20-0": ["s19-20-0", "s19-20-1"],
	"s19-21-0": ["s19-21-0", "s19-21-1", "s19-21-2"],
	"s19-21-3": ["s19-21-3", "s19-22-0"],
	"s19-23-0": ["s19-23-0", "s19-23-1", "s19-23-2", "s19-23-3"],
	"s19-108-0": ["s19-108-0", "s19-108-0-sub1"],
	"s20-1-0": ["s20-1-0", "s20-1-0-sub1"],
	"s20-1-2": ["s20-1-2", "s20-2-0"],
};
const special1 = [
	{
		key: "group-14-1",
		members: ["13-0", "13-1", "13-2", "13-3", "13-4", "14-0", "14-1"],
	},
	{
		key: "14-101",
		members: ["14-101"],
	},
	{
		key: "14-2",
		members: ["14-2"],
	},
	{
		key: "group-14-4",
		members: ["14-3", "14-4"],
	},
];
const special2 = [
	{
		key: "18-14",
		members: ["18-14"],
	},
	{
		key: "18-107",
		members: ["18-107"],
	},
	{
		key: "group-19-0",
		members: ["18-15", "19-0"],
	},
	{
		key: "19-101",
		members: ["19-101"],
	},
	{
		key: "group-19-2",
		members: ["19-1", "19-2"],
	},
	{
		key: "19-102",
		members: ["19-102"],
	},
	{
		key: "19-103",
		members: ["19-103"],
	},
	{
		key: "group-19-8",
		members: ["19-3", "19-4", "19-5", "19-6", "19-7", "19-8"],
	},
];
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export function projectLegacy(completion, timeline) {
	const c = { ...completion },
		t = { ...timeline };
	function collect(prior) {
		const completed = new Set();
		let found = false;
		for (const p of prior) {
			if (has(c, p.key)) {
				found = true;
				if (c[p.key] === true)
					p.members.forEach((id) => completed.add(id));
				delete c[p.key];
			}
			for (const id of p.members) {
				if (has(c, id)) {
					found = true;
					if (c[id] === true) completed.add(id);
					delete c[id];
				}
			}
		}
		return { completed, found };
	}
	function split(old, prior, keys, merged) {
		const { completed, found } = collect(prior);
		if (!has(c, old) && !found) return;
		for (const g of groups.filter((g) => keys.includes(g.key))) {
			for (const id of g.tasks) {
				if (merged && ["s18-tax-h1", "s19-4-boarding"].includes(id))
					continue;
				const ids = merged ? aliases[id] || [id] : [id];
				if (
					c[old] === true ||
					ids.every((z) =>
						[...completed].some((m) => z.startsWith("s" + m + "-")),
					)
				) {
					t[id] = true;
					if (merged && !t.__timelineMergeV1)
						ids.forEach((z) => (t[z] = true));
				}
			}
			if (g.tasks.every((id) => t[id] === true)) c[g.key] = true;
		}
		delete c[old];
	}
	split("group-v3-14-4", special1, ["group-v4-day1", "group-v4-14-4"], false);
	split(
		"group-v3-19-8",
		special2,
		["group-v5-18-evening", "group-v5-19-8"],
		true,
	);
	for (const g of groups.filter((g) => g.prior.length)) {
		const { completed, found } = collect(g.prior);
		if (!found) continue;
		if (g.members.every((id) => completed.has(id))) c[g.key] = true;
		for (const id of g.tasks)
			if (
				g.members.some(
					(m) => completed.has(m) && id.startsWith("s" + m + "-"),
				)
			)
				t[id] = true;
	}
	if (!t.__timelineMergeV1)
		for (const [key, ids] of Object.entries(aliases)) {
			if (ids.some((id) => has(t, id))) {
				t[key] = ids.every((id) => t[id] === true);
				ids.filter((id) => id !== key).forEach((id) => delete t[id]);
			}
		}
	for (const g of groups)
		if (c[g.key] === true) for (const id of g.tasks) t[id] = true;
	return Object.fromEntries(
		groups
			.flatMap((g) => g.tasks)
			.filter((id) => typeof t[id] === "boolean")
			.map((id) => [id, t[id]]),
	);
}
