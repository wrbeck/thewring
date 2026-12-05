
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

DefaultSaveData.ships = ["Grand"];

