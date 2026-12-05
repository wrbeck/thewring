ShipDefs = {}


ShipDefs.Grand = {
	name: "Grand",

	props: {
		forwardAccel: .000,  //#
		reverseAccel: .000,
		angularAccel: .01,  //#
		rudderResponsiveness: .000,
		maxAlt: 2000
	},

	components: [
		{ isHullPart: true,
			name: "grandBowsprit",
			vis: {
				shift: -2.6,
				depth: -12,
				left: {frame: "ships (grandBowsprit)", offsets: {x: 0, y: 0}}, 
				center: {frame: "ships (grandBowsprit)", offsets: {x: 0, y: 0}}, 
				front: {frame: "ships (grandBowspritFront)", offsets: {x: 0, y: -10}}, 
				centerFront: {frame: "ships (grandBowspritFront)", offsets: {x: 0, y: -10}},
				side: {frame: "ships (grandBowSide)", offsets: {x: 0, y: 0}}
			}
		}, 
		{ isBow: true,isHullPart: true,
			name: "grandBow",
			vis: {
				shift: -1.7,
				depth: -10,
				left: {frame: "ships (grandBow)", offsets: {x: 0, y: 0}}, 
				center: {frame: "ships (grandBow)", offsets: {x: 0, y: 0}}, 
				front: {frame: "ships (grandBowFront)", offsets: {x: 0, y: 5}}, 
				centerFront: {frame: "ships (grandBowFront)", offsets: {x: 0, y: 5}},
				side: {frame: "ships (grandBowSide)", offsets: {x: 0, y: 0}}
			}
		}, 
		{ isHull: true,
			name: "grandHull",
			repairState: 0,
			vis: {
				shift: 0,
				depth: 0,
				left: {frame: "ships (grandHull)", offsets: {x: 0, y: 0}}, 
				center: {frame: "ships (grandHull)", offsets: {x: 0, y: 0}},
				front: {frame: "ships (grandHull)", offsets: {x: 0, y: 0}}, 
				centerFront: {frame: "ships (grandHull)", offsets: {x: 0, y: 0}},
				side: {frame: "ships (grandHullSide)", offsets: {x: 0, y: 0}}
			}
		},
		{ isStern: true,
			name: "grandStern",
			vis: {
				shift: 2,
				depth: 10,
				left: {frame: "ships (grandStern)", offsets: {x: 0, y: 4}}, 
				center: {frame: "ships (grandStern)", offsets: {x: 0, y: 4}},
				front: {frame: "ships (grandStern)", offsets: {x: 0, y: 4}}, 
				centerFront: {frame: "ships (grandStern)", offsets: {x: 0, y: 4}},
				side: {frame: "ships (grandSternSide)", offsets: {x: 0, y: 4}}
			}
		},
		{ isTransom: true,isHullPart: true,
			name: "grandTransom",
			vis: {
				shift: 3.5,
				depth: 20,
				left: {frame: "ships (grandTransom)", offsets: {x: 0, y: 10}}, 
				center: {frame: "ships (grandTransom)", offsets: {x: 0, y: 10}},
				front: {frame: "ships (grandTransom)", offsets: {x: 0, y: 10}}, 
				centerFront: {frame: "ships (grandTransom)", offsets: {x: 0, y: 10}},
				side: {frame: "ships (grandTransom)", offsets: {x: 0, y: 10}}
			}
		},
		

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
			name: "seaEngine1", // name of usable key
			class: "SeaEngine",
			label: "Small Motor",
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
			name: "sail1",
			class: "Sail",
			label: "Lateen Sail",
			repairState: 0,
			category: USABLES_COMPONENT + USABLES_SAIL,
			vis: {
				shift: 0,
				depth: 1,
				origin: {x: 0, y: 1},
				mastFrame: "ships (mast)",
				mastOrigin: {x: .25, y: 1},
				mastY: 5,
				luffAnimPrefix: "lateen-luff-",
				luffAnimLastFrame: 7,
				dropAnimPrefix: "lateen-drop-0",
				dropAnimLastFrame: 9,
				//full sail frames
				left: {frame: "lateen-luff-0", offsets: {x: 0, y: -20}}, 
				center: {frame: "lateen-luff-0", offsets: {x: 0, y: -20}},
				front: {frame: "lateen-luff-0", offsets: {x: 0, y: -20}}, 
				centerFront: {frame: "lateen-luff-0", offsets: {x: 0, y: -20}},
				side: {frame: "lateen-luff-0", offsets: {x: 0, y: -20}}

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
	




