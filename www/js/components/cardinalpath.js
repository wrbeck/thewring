

class CardinalPath {


	constructor(width = 200, height = 70, desiredPop = 50){
		this.grid = [];
		this.w = width;
		this.h = height;

		//available card dirs - n to set as populated
		this.drop = 1; // 2 makes a single island

		this.targetCount = 4;

		this.maxRuns = this.w * this.height;

		// this.shiftCount = 0;
		// this.shiftMax = shifts;

		this.desiredPop = desiredPop;

		this.typeUndecided = 0;
		this.typeEmpty = 1;
		this.typePopulated = 2;

		this.reinit();
	}

	reinit(){
		this.grid = [];
		this.totalPop = 0;
		this.totalPopTrack = [];
		this.runCount = 0;

		this.start = null;
		this.furthestDist = null;
		this.furthestPoint = null;

		this.popCount = 0;

		this.drySpells = {up: 0, down: 0, left: 0, right: 0}
		this.conseqSingles = 0;

		for(let y=0;y<this.h;y++){
			this.grid.push([]);
			for(let x=0;x<this.w;x++) this.grid[y].push(this.typeUndecided);
		}
	}


	newGrid(fillType = 0){
		this.grid = [];
		for(let y=0;y<this.h;y++){
			this.grid.push([]);
			for(let x=0;x<this.w;x++) this.grid[y].push(fillType);
		}
	}



	recurseCardinals(pt){
		if(this.start === null){
			this.start = {x: pt.x, y: pt.y}
		}
		let dx = pt.x - this.start.x;
		let dy = pt.y - this.start.y;
		let dist = Math.sqrt(dx * dx + dy * dy);
		if(dist > this.furthestDist){
			this.furthestDist = dist;
			this.furthestPoint = {x: pt.x, y: pt.y}
		}

		this.runCount++;
		if(this.runCount >= this.maxRuns) return;

		let free = this.findFreeCardinalNeighbors(pt);
		let initFreeCount = free.length;

		let targetCount = Math.min(this.targetCount, free.length);
		targetCount = Math.max(0, targetCount);

		let count = 0;

		if(count < targetCount && free.length){
			//take one free point at random
			let i = free.length > 0 ? Phaser.Math.RND.between(0, free.length -1) : 0; //zero-based
			let pt = free.splice(i, 1)[0];
			this.runCount++;

			if(this.grid[pt.y][pt.x] < this.typePopulated){
				this.grid[pt.y][pt.x] = this.typePopulated + initFreeCount;
				this.totalPop++;
			}

			this.recurseCardinals(pt)
		} 

		//are we back to start?
		if(pt.x == this.start.x && pt.y == this.start.y){
			console.log("BACK TO STARt")
			console.log(this.totalPop);
			this.totalPopTrack.push(this.totalPop);

			//break if stuck in loop
			let prevPop = this.totalPopTrack[this.totalPopTrack.length - 2];
			if(prevPop == this.totalPop){
				console.log("STUCK: breaking")
				return;
			}

			if(this.totalPop < this.desiredPop){

				let x = this.start.x + Math.floor(this.furthestDist);
				let y = this.start.y + Math.floor(this.furthestDist * .75);
				//wrap to grid;
				x = x >= this.w ? x - this.w : x;
				y = y >= this.h ? y - this.h : y;

				if(x == this.start.x && y == this.start.y) return false;

				this.start.x = x;
				this.start.y = y;

				this.recurseCardinals({x: x, y: y});

				return false;
			}

		} 

		return true;
	}




	someSides(leaveOpen = 1, chanceSkip = 0){
		for(let y=0;y<this.grid.length;y++){
			for(let x=0;x<this.grid[y].length;x++){
				let free = this.findFreeCardinalNeighbors({x: x, y: y});

//				let thisLeaveOpen = 3;
				if(Phaser.Math.RND.frac() < chanceSkip) continue;

				while(free.length > leaveOpen){
					//take one free point at random
					let i = free.length > 0 ? Phaser.Math.RND.between(0, free.length -1) : 0; //zero-based
					let pt = free.splice(i, 1)[0];
					this.grid[pt.y][pt.x] = this.typePopulated;
				}
			}
		}
	}




// 	recursePathsFirst(pt){
// 		this.runCount++;
// 		if(this.runCount >= this.maxRuns) return;

// 		let free = this.findFreeCardinalNeighbors(pt);

// 		this.conseqSingles++;
		
// 		let targetCount = Math.max(0, free.length - this.drop);

// 		let count = 0;
// 		while(count < targetCount && free.length){
// 			//take one free point at random
// 			let i = free.length > 0 ? Phaser.Math.RND.between(0, free.length -1) : 0; //zero-based
// 			let pt = free.splice(i, 1)[0];
// //			this.grid[pt.y][pt.x] = this.typePopulated;
// 			this.grid[pt.y][pt.x] = this.typePopulated + initFreeCount;
// 			this.runCount++;
// 			this.recursePathsFirst(pt);
// 		}
// 		for(let pt of free) this.grid[pt.y][pt.x] = this.typeEmpty;
// 	}


	/*

		this is the special case when we drop 2 of available free paths, AND
		recurse before marking other paths empty
	*/
	recurseCardinalsIsland(pt){
		this.runCount++;
		if(this.runCount >= this.maxRuns){
			console.log("Max runs: " + this.runCount);
			return;
		}

		let free = this.findFreeCardinalNeighbors(pt);
		let initFreeCount = free.length;
		let i=0;
		while(initFreeCount == 0 && i < 3){
			pt.x += 1;
			free = this.findFreeCardinalNeighbors(pt);
			initFreeCount = free.length;
			i++;
		}


		let count = 0;
		let nextPt = null;
		while(free.length){
			//take one free point at random to populate
			
			let i = Phaser.Math.RND.between(0, free.length -1);
			let pt = free.splice(i, 1)[0];
			this.grid[pt.y][pt.x] = this.typePopulated + initFreeCount;
			nextPt = pt;
			this.totalPop++;
			this.runCount++;
		}

		if(nextPt) this.recurseCardinalsIsland(nextPt);
	}


	findFreeCardinalNeighbors(pt, lessThanType = 1){
		let free = [];
		//above
		if(this.grid[pt.y - 1] !== undefined){
			if(this.grid[pt.y -1][pt.x] < lessThanType){
				free.push({x: pt.x, y: pt.y - 1});
			} else this.drySpells.up++;
		} else this.drySpells.up++;

		//below
		if(this.grid[pt.y + 1] !== undefined){
			if(this.grid[pt.y + 1][pt.x] < lessThanType) free.push({x: pt.x, y: pt.y + 1});
			else this.drySpells.down++;
		} else this.drySpells.down++;
		//left
		if(pt.x > 0){
			if(this.grid[pt.y][pt.x -1] < lessThanType) free.push({x: pt.x -1, y: pt.y});
			else this.drySpells.left++;
		}  else this.drySpells.left++;
		//right
		if(pt.x + 1 < this.w){
			if(this.grid[pt.y][pt.x + 1] < lessThanType) free.push({x: pt.x +1, y: pt.y});
			else this.drySpells.right++;
		} else this.drySpells.right++;
		return free;
	}


	thinOddRowsCols(type = 0){
		for(let y=0;y<this.h;y++){
			for(let x=0;x<this.w;x++){
				if((y % 2 == 1) || (x % 2 == 1)) this.grid[y][x] = type;
			}
		}
	}

	collapseFromOdd(){
		let newGrid = [];
		let newY = 0;
		for(let y=0;y<this.grid.length;y++){
			if((y % 2 == 1)) continue;
			newGrid.push([]);

			for(let x=0;x<this.grid[y].length;x++){
				if((x % 2 == 1))continue;
				newGrid[newY].push(this.grid[y][x]);
			}

			newY++;
		}

		this.grid = newGrid;
		this.h = this.grid.length;
		this.w = this.grid[0].length;
	}

	expand(size = 2){
		let newGrid = [];

		//create empty new
		for(let y=0;y<this.grid.length * size; y++){
			newGrid.push([]);
			for(let x=0;x<this.grid[0].length * size; x++){
				newGrid[y].push(0);
			}
		}

		//map old to new
		for(let y=0;y<this.grid.length;y++){
			for(let x=0;x<this.grid[y].length; x++){
				newGrid[y * size][x * size] = this.grid[y][x]; 
			}
		}

		this.grid = newGrid;
		this.h = this.grid.length;
		this.w = this.grid[0].length;
	}


	visualize(canvas, colorMap = [{r:0, g:0, b:255}, {r:255, g:255, b:255}, {r:255, g:0, b:0}, {r:0, g:255, b:0}, {r: 0, g: 0, b: 0}]){
		canvas.width = this.w;
		canvas.height = this.h;
		var ctx = canvas.getContext('2d');
		var image = ctx.createImageData(canvas.width, canvas.height);
		var data = image.data;

		for(let y=0; y<this.grid.length; y++){
			for(let x=0;x<this.grid[y].length; x++){
				//track last x's
				let value = this.grid[y][x];

				let bit8 = Math.floor(value * 255);
				let color = [bit8, bit8, bit8];

				let cell = (x + y * this.w) * 4; //this syncs the "scanning" of the image data as a series of columns

				//render all zeros as light blue
				if(colorMap[value]){
					data[cell] = colorMap[value].r;
					data[cell + 1] = colorMap[value].g;
					data[cell + 2] = colorMap[value].b;
				} else {
					data[cell] = color[0];
					data[cell + 1] = color[1];
					data[cell + 2] = color[2];

				}
				data[cell + 3] = 255; // alpha.
			}
		}
		ctx.putImageData(image, 0, 0);
	}



}