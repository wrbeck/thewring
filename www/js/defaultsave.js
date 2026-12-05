
const INV_SKELETON = {}
INV_SKELETON[USABLES_COMPONENT] = [];
INV_SKELETON[USABLES_RESOURCE] = [];
INV_SKELETON[USABLES_BIOLOGICAL] = [];

const DefaultSaveData = {inventory: {}}

DefaultSaveData.inventory[USABLES_COMPONENT] = [
	{ name: "oldEngine", label: "Iron Ore", count: 2, category: USABLES_RESOURCE, icon: "icon (gold).png"},
];

DefaultSaveData.inventory[USABLES_RESOURCE] = [
	{ name: "iron", label: "Iron Ore", count: 2, category: USABLES_RESOURCE, icon: "icon (gold).png"},
	{ name: "copper", label: "Copper Ore", count: 2, category: USABLES_RESOURCE, icon: "icon (crystal1).png"},
];

DefaultSaveData.inventory[USABLES_BIOLOGICAL] = [
	{ name: "fluff_seed", label: "Fluffy Seed", count: 5, category: USABLES_BIOLOGICAL, icon: "icon (crystal2).png"}
];

DefaultSaveData.ships = [
		
	{
		name: "Grand",

		props: {
			forwardAccel: .000,  //#
			reverseAccel: .000,
			angularAccel: .01,  //#
			rudderResponsiveness: .000,
			maxAlt: 2000
		},

		components: [
			{ isHullPart: true,	name: "grandBowSprit",	repairState: 0  }, 
			{ isBow: true,isHullPart: true,	name: "grandBow",	repairState: 0 }, 
			{ isHull: true,	name: "grandHull",	repairState: 0 },
			{ isStern: true,name: "grandStern",	repairState: 0 },
			{ isTransom: true,isHullPart: true,	name: "grandTransom",	repairState: 0  },
	//			entire sub object gets moved between here and uninstalled in inventory
			{
				name: "engine1", // name of usable key
				class: "AirEngine",
				label: "Small Solar Motor",
				repairState: 0,
				category: USABLES_COMPONENT + USABLES_ENGINE,
				icon: "icon (gold).png",

				xvis: {
					shift: 5,
					depth: 21,
					left: {frame: "prop", offsets: {x: 0, y: -5}}, 
					center: {frame: "prop", offsets: {x: 0, y: -5}}
				}
			},

			{
				name: "keel1", // name of usable key
				label: "Cloud Keel, Small",
				repairState: 0,
				category: USABLES_COMPONENT + USABLES_KEEL,
				icon: "icon (gold).png",

				xvis: {
					shift: 0,
					depth: -2,
					left: {frame: "ships (keelMedium)", offsets: {x: 0, y: 12}}, 
					center: {frame: "ships (keelMedium)", offsets: {x: 0, y: 12}}, 
				}
			},

			{
				name: "cannon",
				class: "Cannon",
				label: "cannon",
				repairState: 0,
				category: USABLES_COMPONENT + USABLES_CANNON,
				icon: "icon (gold).png",

				xvis: {
					shift: -2,
					depth: -20,
					left: {frame: "tools (cannon)", offsets: {x: 0, y: -8}}, 
					center: {frame: "tools (cannon)", offsets: {x: 0, y: -8}}
				}
			},

			{
				name: "rudderLarge",
				class: "Rudder",
				label: "rudder",
				repairState: 0,
				category: USABLES_COMPONENT + USABLES_CANNON,
				icon: "icon (gold).png",

				vis: {
					shift: 3.5,
					depth: 21,
					origin: {x: 0, y: 0},
					left: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 7}}, 
					center: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 7}},
					front: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 7}},
					centerFront: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 7}},
					side: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 7}}

				}
			},
		]
	}
		

];

