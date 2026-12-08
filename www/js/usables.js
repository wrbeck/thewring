//categories in inv
const USABLES_COMPONENT = 1;
const USABLES_RESOURCE = 2;
const USABLES_BIOLOGICAL = 4;
const USABLES_OTHER = 64;
//others, usable as flags
const USABLES_ENGINE = 128;
const USABLES_WEAPON = 256;
const USABLES_SEED = 512;
const USABLES_SUBCOMPONENT = 2**10;
const USABLES_KEEL = 2**11;
const USABLES_GRAPPLER = 2**12;
const USABLES_CANNON = 2**13;
const USABLES_SPOTBEAM = 2**14;
const USABLES_SAIL = 2**15;
const USABLES_BODY = 2**16;

let Usables = {

	engine1: {
		label: "Engine 1",
		invType: USABLES_COMPONENT + USABLES_ENGINE, desc: "A basic engine for enginning",
		icon: "", 
		/* if 0, affect of buffs are permanent (while installed)
		*/
		duration: 0,
		cooldownDuration: 0,
		//usesThrust: false,
		/*
			state of repair 0 is fully functioning,
			states are progressively worse
		*/
		repairStates: [
			{ desc: "Humming", props: { forwardAccel: .002, reverseAccel: .00005, airEqualization: 1}}, //fully functioning
		],

		repairsWith: { iron: 1, saffire: 1, copper: 1 },
	},



	seaEngine1: {
		label: "Sea Engine 1",
		invType: USABLES_COMPONENT + USABLES_ENGINE, desc: "A basic engine for enginning",
		icon: "", 
		/* if 0, affect of buffs are permanent (while installed)
		*/
		duration: 0,
		cooldownDuration: 0,
		//usesThrust: false,
		/*
			state of repair 0 is fully functioning,
			states are progressively worse
		*/
		repairStates: [
			{ desc: "Humming", props: { forwardSeaAccel: .015, reverseSeaAccel: .01}}, //fully functioning
		],

		repairsWith: { iron: 1, saffire: 1, copper: 1 },
	},




	keel1: {
		label: "Cloud Keel, Small",
		invType: USABLES_COMPONENT, desc: "Can't turn on a dime, but it does turn.",
		icon: "",
		repairStates: [
			{ desc: "Glowing", props: {keelGrip: 0}}, //fully functioning
		],
		repairsWith: { iron: 1, saffire: 1, copper: 1 },

	},


	rudderLarge: {
		label: "Rudder, Larger",
		invType: USABLES_COMPONENT, desc: "turns big ships.",
		icon: "",
		repairStates: [
			{ desc: "Glowing", props: { angularAccel: .4, rudderResponsiveness: .1}}, //fully functioning
		],
		repairsWith: { iron: 1, saffire: 1, copper: 1 },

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



	enginet: {
		label: "Engine T",
		//usesThrust: true,

		invType: USABLES_COMPONENT + USABLES_ENGINE, desc: "A basic thrusting engine",
		icon: "", 
		
		/*
			state of repair 0 is fully functioning,
			states are progressively worse
		*/
		repairStates: [
			{ desc: "Humming", props: { forwardAccel: .0008, reverseAccel: .0005}}, //fully functioning
		],
		repairsWith: { iron: 1, saffire: 1, copper: 1 },
	},


	cannon: {
		label: "Cannon", class: "Cannon",

		invType: USABLES_COMPONENT + USABLES_CANNON, desc: "Anchor shooter",
		icon: "",
		repairStates: [
			{ desc: "Glowing", props: { }}, //fully functioning
		],
		repairsWith: { iron: 1, saffire: 1, copper: 1 }

	},




	nozzle1: {
		label: "Nozzle",
		invType: USABLES_COMPONENT + USABLES_SUBCOMPONENT, desc: "improves thrust by disipating heat",
		icon: "", frames: null,
		repairStates: [
			{desc: "", buffs: {forwardAccel: .0002, reverseAccel: .0000} },
			{desc: "inoperable", buffs: {forwardAccel: 0, reverseAccel: 0} },
		],
		repairsWith: { saffire: 1, copper: 1 },
	},


	hullGrease: {
		label: "Hull Grease",
		invType: USABLES_COMPONENT + USABLES_SUBCOMPONENT, desc: "Reduces drag on the hull",
		icon: "", frames: null,
		duration: 0,
		cooldownDuration: 0,
		repairStates: [
			{desc: "Slick.", buffs: { maxForwardSpeed: .05} }
		],
	},


	spotBeam: {
		label: "Spot Beam",
		invType: USABLES_COMPONENT + USABLES_SPOTBEAM, desc: "Helps site ",
		icon: "",
		duration: 0, colldownDuration: 0,
		repairStates: [
			{desc: "Good", buffs: {}}
		],
	}


}