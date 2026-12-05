const ShipsSettings = {

	//default so that you don't need to specify all elements for all ships
	default: {

		//vertical factors
		buoyancy: 1,
		airDragMaxSpeed: 20,
		seaDragMaxSpeed: 5,
		vertAccel: .02,
		airEqualization: 0,
		seaEqualization: 0,

		angularAccel: 0,  //#
		maxAngularSpeed: .006, //#
		rudderResponsiveness: 0,
		maxRudder: .22,
		keelGrip: .15,
		maxPossibleSpd: .04, // used by UI speed needle
		hullDepth: 10,

		throttleIncs: .25, // e.g. .25 would model 1/4 half 3/4 full   //#
		autoNeutral: true, //when not pressing accel, throttle (thrust) is zero

//		inherentDrag: 2.5, // 2.5 little drift  .25 very drifty


		forwardAccel: 0,  //#
		reverseAccel: 0,
		forwardSeaAccel: 0,  //#
		reverseSeaAccel: 0,
		maxForwardSpeed: .1, 
		maxForwardSeaSpeed: .025,
		waterline: 5, //px


		windCatch: .2,
		maxAlt: 2000,
		collisionRadius: .18,  // 25pixel radius = .18 world coords radius;; pixels radius x .0072 = collisionRadius
		hitEdges: [
			{x: -26, y: 0}, //left
			{x: 26, y: 0}, //right
			{x: 0, y: 17}, //bottom
			{x: 0, y: -24} //top
		],
		deckLine: [{x: -15, y: 0}, {x: 15, y: 0}]
	},





	// tug: {
	// 	bow: { shift: -1.25,
	// 		left: {frame: "modern (bow)", offsets: {x: 0, y: 5}}, 
	// 		center: {frame: "modern (bowCenter)", offsets: {x: 0, y: 5}}, 
	// 		front: {frame: "modern (bowFront)", offsets: {x: 0, y: 5}}, 
	// 		centerFront: {frame: "modern (bowCenterFront)", offsets: {x: 0, y: 5}},
	// 		side: {frame: "modern (sideBow)", offsets: {x: -4, y: 5}}
	// 	}, 
	// 	body: { shift: 0,
	// 		left: {frame: "modern (hull)", offsets: {x: 0, y: 0}}, 
	// 		center: {frame: "modern (hullFront)", offsets: {x: 0, y: 0}},
	// 		front: {frame: "modern (hull)", offsets: {x: 0, y: 0}}, 
	// 		centerFront: {frame: "modern (hullFront)", offsets: {x: 0, y: 0}},
	// 		side: {frame: "modern (sideHull)", offsets: {x: 0, y: 0}}
	// 	},
	// 	stern: { shift: 1.5,
	// 		left: {frame: "modern (stern)", offsets: {x: 0, y: -4}}, 
	// 		center: {frame: "modern (sternCenter)", offsets: {x: 0, y: -4}},
	// 		front: {frame: "modern (stern)", offsets: {x: 0, y: -4}}, 
	// 		centerFront: {frame: "modern (sternCenter)", offsets: {x: 0, y: -4}},
	// 		side: {frame: "modern (sideStern)", offsets: {x: 8, y: -4}}
	// 	},

	// 	//this is shipObject.defaultProps
	// 	props: {
	// 		forwardAccel: .000,  //#
	// 		reverseAccel: .000,
	// 		angularAccel: .01,  //#
	// 		rudderResponsiveness: .000,
	// 		maxAlt: 2000
	// 	}
	// }


}

