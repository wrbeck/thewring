ShipDefs.Gull = {
	name: "Gull",

	props: {
		forwardAccel: .000,  //#
		reverseAccel: .000,
		angularAccel: .01,  //#
		rudderResponsiveness: .000,
		maxAlt: 2000,
		waterline: 15,
	},

	components: [
		{ isBow: true,
			name: "grandBow",
			vis: {
				shift: -1.5,
				depth: -10,
				left: {frame: "gull (bow)", offsets: {x: 0, y: -4}}, 
				center: {frame: "gull (bow)", offsets: {x: 0, y: -4}}, 
				front: {frame: "modern (bow)", offsets: {x: 0, y: -4}}, 
				centerFront: {frame: "modern (bow)", offsets: {x: 0, y: 0}},
				side: {frame: "modern (sideBow)", offsets: {x: -4, y: 0}}
			}
		}, 
		{ isHull: true,
			name: "grandHull",
			//the hull comp tracks repairState
			repairState: 0,
			vis: {
				shift: 0,
				depth: 0,
				left: {frame: "gull (hull)", offsets: {x: 0, y: 0}}, 
				center: {frame: "gull (hull)", offsets: {x: 0, y: 0}},
				front: {frame: "modern (hull)", offsets: {x: 0, y: 0}}, 
				centerFront: {frame: "modern (hullFront)", offsets: {x: 0, y: 0}},
				side: {frame: "modern (sideHull)", offsets: {x: 0, y: 0}}
			}
		},
		{ isStern: true,
			name: "grandStern",
			vis: {
				shift: 1.5,
				depth: 10,
				left: {frame: "gull (stern)", offsets: {x: 0, y: -1}}, 
				center: {frame: "gull (stern)", offsets: {x: 0, y: -1}},
				front: {frame: "modern (stern)", offsets: {x: 0, y: -1}}, 
				centerFront: {frame: "modern (sternCenter)", offsets: {x: 0, y: -4}},
				side: {frame: "modern (sideStern)", offsets: {x: 8, y: -4}}
			}
		},
		{ isTransom: true,
			name: "grandTransom",
			vis: {
				shift: 2.5,
				depth: 20,
				left: {frame: "gull (transom)", offsets: {x: 0, y: -2}}, 
				center: {frame: "gull (transom)", offsets: {x: 0, y: -2}},
				front: {frame: "modern (transom)", offsets: {x: 0, y: -2}}, 
				centerFront: {frame: "modern (sternCenter)", offsets: {x: 0, y: -4}},
				side: {frame: "modern (sideStern)", offsets: {x: 8, y: -4}}
			}
		},
		

//			entire sub object gets moved between here and uninstalled in inventory
		{
			name: "engine1", // name of usable key
			class: "AirEngine",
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
				front: {frame: "lateen-luff-0", offsets: {x: 0, y: -2}}, 
				centerFront: {frame: "lateen-luff-0", offsets: {x: 0, y: -4}},
				side: {frame: "lateen-luff-0", offsets: {x: 8, y: -4}}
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
				shift: 2,
				depth: 21,
				origin: {x: 0, y: 0},
				left: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 2}}, 
				center: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 2}},
				front: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 2}},
				centerFront: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 2}},
				side: {frame: "ships (rudderLarge)", offsets: {x: 0, y: 2}}
			}
		},
	]
}
	