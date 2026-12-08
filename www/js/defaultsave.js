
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
		name: "Ship1",

		props: {
		},

		components: [
			{ name: "ship1Bow",	repairState: 0 }, 
			{ isHull: true,	name: "ship1Hull",	repairState: 0 },
			{ name: "ship1Stern",	repairState: 0 },
			{ name: "ship1Transom",	repairState: 0  },
	//			entire sub object gets moved between here and uninstalled in inventory
			{
				name: "engine1", // name of usable key
				repairState: 0
			},

			{
				name: "keel1", // name of usable key
				repairState: 0,
			},

			{
				name: "cannon",
				repairState: 0,
			}
		]
	}
		

];

