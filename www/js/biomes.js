

let Biomes = {

	default: {
		polyJsonKey: "biome1polys",

		//how much each grid point obj can be shifted
		shiftPos: 2,

		small: [
			{frame: "isl-smooth (small1)", altOffset: 0, colRadius: 0.3024, h: 1, poly: [-1,-98.5,36,-38.5,39,23.5,17,78.5,-15,89.5,-40,49.5,-37,-36.5,-28,-85.5],
				glowOffset: {x: 3, y: 37}
			}
		],

		medium: [
			{frame: "isl-smooth (medium1)", altOffset: 0, colRadius: 0.396, h: 1, poly: [18,-164,50,-156,55,28,35,151,-11,167,-52,36,-49,-121],
				glowOffset: {x: -11, y: 61}
			},
			{frame: "isl-smooth (medium2)", altOffset: 0, colRadius: 0.388, h: 1, poly: [18,-182,42,-140,51,-89,56,59,43,159,13,181,-18,176,-34,130,-52,58,-51,-135,-27,-179],
				glowOffset: {x: -15, y: 55}
			},
			{frame: "isl-smooth (medium3)", altOffset: 0, colRadius: 0.396, h: 1, poly: [12,-199,19,-131,50,-110,56,59,50,143,16,209,-16,185,-53,77,-53,-32,-47,-132,-41,-195,-11,-209],
				glowOffset: {x: 9, y: 77}
			},
			{frame: "isl-smooth (medium4)", altOffset: 0, colRadius: 0.612, h: 1, poly: [85,-92,82,0,65,70,44,95,39,131,11,153,-48,117,-78,17,-82,-64,-63,-121,-30,-124,-12,-150,22,-154,31,-136,56,-138],
				glowOffset: {x: 2, y: 10}
			},
		],

		large: [
			{frame: "isl-smooth (large1)", altOffset: 0, colRadius: 0.979, h: 1, poly: [-36,-284,19,-267,45,-174,77,-159,82,-105,127,-66,139,56,128,165,38,268,-18,280,-117,172,-137,21,-118,-83,-67,-115,-66,-254],
				glowOffset: {x: 8, y: 137}
			},
			{frame: "isl-smooth (large2)", altOffset: 0, colRadius: 0.9576, h: 1, poly: [-84,-333,-40,-380,6,-382,61,-327,112,-201,127,-66,134,179,70,306,32,319,1,383,-89,358,-118,214,-130,-55,-118,-215,-91,-249],
				glowOffset: {x: 20, y: 141}
			},
		],


		veryLarge: [
			{frame: "isl-smooth (veryLarge1)", altOffset: 300, colRadius: 0.979, h: 1, poly: [], glowOffset: {x: 8, y: 137}},
			{frame: "isl-smooth (veryLarge2)", altOffset: 170, colRadius: 0.979, h: 1, poly: [], glowOffset: {x: 8, y: 137}}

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