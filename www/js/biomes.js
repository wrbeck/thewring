

let Biomes = {

	default: {
		polyJsonKey: "biome1polys",

		//how much each grid point obj can be shifted
		shiftPos: 2,

		small: [
			{frame: "roid1", altOffset: 0, colRadius: 0.3024, h: 1
			}
		],

		medium: [
			{frame: "roid1", altOffset: 0, colRadius: 0.396, h: 1},
			{frame: "roid1", altOffset: 0, colRadius: 0.388, h: 1},
			{frame: "roid1", altOffset: 0, colRadius: 0.396, h: 1},
			{frame: "roid1", altOffset: 0, colRadius: 0.612, h: 1},
		],

		large: [
			{frame: "roid1", altOffset: 0, colRadius: 0.979, h: 1},
			{frame: "roid1", altOffset: 0, colRadius: 0.9576, h: 1},
		],


		veryLarge: [
			{frame: "roid1", altOffset: 0, colRadius: 0.979, h: 1},
			{frame: "roid1", altOffset: 0, colRadius: 0.979, h: 1}

		],

		veg: [
			
		],

		//map the value to 
		valMapping(map, x, y, val, rndNum){
			let type = "medium";

			if(val == 1){
				type = "small";

			} else if(val == 2){
				type = "large";

			} else if(val == 3){
				type = "large";
			} else if(val == 4){
				type = "veryLarge";
			}

			let frame = Math.floor(this[type].length * rndNum);
			return {type: type, index: frame}
		}

	},

	triangle: {

	},


	jagged: {

	},


	flat: {

	},







}