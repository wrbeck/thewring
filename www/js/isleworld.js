/*

	This obj just for creating the map

*/

let IsleWorld = {

	horizonOffsets: [],

	init(gridSizeX, gridSizeY, config = {}){

		this.mapSizeX = gridSizeX;
		this.mapSizeY = gridSizeY;
		this.radius = (gridSizeX + gridSizeY) * .25; //average the two radii

		this.sky = new Fieldcreator();
		this.sky.setSize(this.mapSizeX, this.mapSizeY);


		this.config = config;
		if(typeof this.config.skipKeepChance == "undefined") this.config.skipKeepChance = 0;
		if(typeof this.config.skipKeepWhich == "undefined") this.config.skipKeepWhich = 2;
		if(typeof this.config.clearBZNearVal == "undefined") this.config.clearBZNearVal = 0; //triggers skip
		if(typeof this.config.clearBZNearValSize == "undefined") this.config.clearBZNearValSize = 0;
		if(typeof this.config.lowerBZValNear == "undefined") this.config.lowerBZValNear = 0;

		this.sky2 = new Fieldcreator();
		this.sky2.setSize(this.mapSizeX, this.mapSizeY);

		this.world = null;
	},


	meetWorld(world){
		this.world = world;
	},



	create(seed = false, canvas = false, constrainToRadius = true){

		this.map = [];

		if(false === seed) this.seed = Math.random();
		else this.seed = seed;

		this.sky.setSize(this.mapSizeX, this.mapSizeY);
		this.sky2.setSize(this.mapSizeX, this.mapSizeY);
		this.sky.setParams(this.config.options); 
		this.sky2.setParams(this.config.options2);

		this.sky.build(this.map, seed);
		if(this.config.lowsThresh && this.config.lowsThresh > 0) this.sky.lowsAsThrees(this.map, this.config.lowsThresh);
		this.sky.power(this.map, this.config.power);

		let grid2 = [];

		this.sky2.build(grid2, seed);
		if(this.config.lowsThresh && this.config.lowsThresh > 0) this.sky.lowsAsThrees(grid2, this.config.lowsThresh);
		if(this.config.power2) this.sky.power(grid2, this.config.power2);

		this.sky.multiply(this.map, grid2);

		//separate below zero vals
		belowZero = [];
		for(let y=0;y<this.map.length;y++){
			belowZero.push([]);
			for(let x=0;x<this.map[y].length;x++){
				let val = this.map[y][x];
				if((val + this.config.shift) >= 0) val = 0;
				belowZero[y].push(val);
			}
		}

		if(this.config.shift !== 0) this.sky.shift(this.map, this.config.shift);

		if(this.config.lowsThresh && this.config.lowsThresh > 0) this.sky.lowsAsThrees(this.map, this.config.lowsThresh);
//		this.sky.power(this.map, this.config.power);
		this.sky.valRange(this.map, this.config.below, this.config.above);

		if(this.config.thinWidth){
			console.log("Thinning by sets");
			this.sky.thin(this.map, this.config.thinSet, this.config.thinWidth);
		}
	

		this.sky.highlight(this.map, this.config.hiBottom, this.config.hiTop);

		this.sky.thinSuccessiveOnes(this.map, this.config.thinOnesRange);

		let rare2s = this.sky.rareFromMany(this.map, 2, this.config.min2PerRow, this.config.thin2Thresh, true);
		let rare3s = this.sky.rareFromMany(this.map, 3, this.config.min3PerRow, this.config.thin3Thresh, !this.config.keep3s);
		if(this.config.isolate3dist > 0) this.sky.keepIsolatedPoints(this.map, 3, 3, this.config.isolate3dist);

		if(this.config.useRemap) this.sky.remap(this.map, [2, 1, 0]);

		this.sky.skipNeighbors(this.map, this.config.skipNeighbor, (n) =>{
			let chance = this.world.RND.frac();
			if(chance > this.config.skipKeepChance) return 0;
			if(n == this.config.skipKeepWhich) return 4;
		});

		this.sky.keepNthRows(this.map, this.config.keepRows)

		//prune some ones
		for(let y=1;y<this.map.length - 1;y++){
			for(let x=1;x<this.map[y].length -1 ;x++){
				let val = this.map[y][x];
				if(val !== 1) continue;

				//thin if ones above
				if(this.map[y -1][ x-1] == 1 || this.map[y-1][x] || this.map[y-1][x+1]){
					this.map[y][x] = 0;
				}
			}
		}


		this.sky.pruneValFromMargins(this.map, [1,3]);


		if(constrainToRadius) this.sky.constrainToRadius(this.map, this.radius);



		if(false === canvas) return;
		this.sky.visualize(this.map, canvas);
	
	},


	fleshoutMap(biome){
		let shiftPosHalf = biome.shiftPos * .5;

		//convert ints to objects
		for(let y=0;y<this.mapSizeY;y++){
			for(let x=0;x< this.mapSizeX;x++){
				let val = this.map[y][x];
				let obj = {val: val}
				if(val > 0){
					//no active until cam/world place it
					//don't need this anymore with region loading approach    this.map[y][x].active = 0;
					let xoff = biome.shiftPos * this.world.RND.frac() - shiftPosHalf;
					let yoff = biome.shiftPos * this.world.RND.frac() - shiftPosHalf;
					obj.xoff = xoff;
					obj.yoff = yoff;

					let rnd = this.world.RND.frac();
					let scale = this.world.RND.frac() * .5 + 1;
					let flip = this.world.RND.frac() < .5 ? false : true;
					let set = biome.valMapping(this.map, x, y, val, rnd);
					obj.type = set.type;
					obj.i = set.index;
					obj.flip = flip;
					obj.scl = scale;
				}

				this.map[y][x] = obj;
			}
		}
	}
	
}