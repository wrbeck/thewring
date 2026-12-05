


class Fieldcreator {

	constructor(){
		this.seed;
		this.grid = []; //NOTE that grid points are addressed grid[y][x] because it builds in rows

		this.width = 200;
		this.height = 100;
		this.incMin = .04;  // 
		this.incY = this.incMin;
		this.incMax = .04;  // 

	}


	setSize(w, h){
		this.width = w;
		this.height = h;
	}

	setParams(obj = {}){
		Helpers.setDefaults(obj, 
			{
				incMin: .15,
				incMax: .15, 
				incY: 0,
				skipNeighbor: 0
			}
		);
		this.incMin = obj.incMin;
		this.incMax = obj.incMax;
		this.incY = obj.incY;
		if(this.incY == 0) this.incY = this.incMin;

		this.counts = [];
		for(let i=0; i<this.range; i++) this.counts[i] = 0;

	}



	build(grid, seed = 0, ystart = 0){

		if(seed == 0) seed = Math.random();

		noise.seed(seed);

		this.seed = seed;

		var xoff;
		var yoff = ystart;

		var incX = this.incMin;
		var incY = this.incMin;

		for (var y = 0; y < this.height; y++) {
			xoff = 0;
			grid[y] = [];

			for (var x = 0; x < this.width; x++) {
				var value = Math.abs(noise.perlin2(xoff, yoff));//Math.abs(noise.perlin2(x / 100, y / 100));
				grid[y][x] = value;
				xoff += incX;
			}
			yoff += incY;
		}

		return grid;
	}


	multiply(grid1, grid2){
		for (var y = 0; y < grid1.length; y++) {
			for (var x = 0; x < grid1[y].length; x++) {
				grid1[y][x] *= grid2[y][x];
			}
		}
	}

	//if wraps are true, the values wrap when passing above 1 or below 0
	shift(grid1, amt = 0, wrap0 = false, wrap1 = false){
		for (var y = 0; y < grid1.length; y++) {
			for (var x = 0; x < grid1[y].length; x++) {
				let val = grid1[y][x] + amt;
				if(wrap0 && val < 0) val += 1;
				if(wrap1 && val > 1) val -= 1;
				//final clamping
				grid1[y][x] = Math.max(0.0, Math.min(1.0, val));
			}
		}
	}


	invert(grid, relativeTo = 1){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(grid[y][x] != 0) grid[y][x] = relativeTo - grid[y][x];
			}
		}
	}

	
	remap(grid, map = []){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(typeof map[grid[y][x]] != "undefined"){
					grid[y][x] = map[grid[y][x]];
				}
			}
		}
	}


	constrainToRadius(grid, radius){
		let radiusX = Math.floor(grid[0].length * .5);
		let radiusY = Math.floor(grid.length * .5);
		let distSq = radius * radius;
		for(let y=0;y<grid.length;y++){
			for(let x =0;x<grid[y].length; x++){
				let dy = radiusY - y;
				let dx = radiusX - x;
				let dsq = dx * dx + dy *dy;
				if(dsq > distSq) grid[y][x] = 0;
			}
		}
	}



	lowsAsThrees(grid, lowThresh = 0){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				if(val < lowThresh) grid[y][x] = 3;
			}
		}
	}

	power(grid, power){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				//skip any marked as 3s in findLows
				if(val == 3) continue;
				grid[y][x] =  Math.pow(val, power);
			}
		}
	}

	valRange(grid, dropBelow, dropAbove){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				//skip any marked as 3s in findLows
				if(val == 3) continue;
//				val = Math.pow(val, power);
				if(val < dropBelow) val = 0;
				else if(val > dropAbove) val = 2;
				grid[y][x] = val;
			}
		}
	}

	thin(grid, spots = [.1, .2, .3, .4], width = .05){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				for(let s=0;s<spots.length;s++){
					if(val >= spots[s] && val < (spots[s] + width)){
						grid[y][x] = 0;
						break;
					}
				}
			}
		}
	}

	keepNthRows(grid, nth = 2){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(y % nth !== 0) grid[y][x] = 0;
			}
		}	
	}

	normalize(grid, asOneToTen = false){
		//first find largest
		let initMax = -99999;
		let initMin = 99999;
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(grid[y][x] > initMax) initMax = grid[y][x];
				if(grid[y][x] < initMin) initMin = grid[y][x];
			}
		}

		let dist = initMax - initMin;
		let distInv = 1/dist;

		let counts = [];

		if(asOneToTen) counts = [0,0,0,0,0,0,0,0,0,0,0];

		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				val = val * distInv - initMin;
				if(asOneToTen){
					val = Math.floor(val * 10);
					counts[val]++;
				}
				grid[y][x] = val;
			}
		}

		return counts;
	}


	skipNeighbors(grid, skip = 1, skipCallback = null){
		if(skip == 0) return;
		let n = 0;
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {

				//avoid pruning special values
				if(grid[y][x] > 2) continue;

				//skipping
				if(n){
					let val = 0;
					if(skipCallback) val = skipCallback(n);
					grid[y][x] = val;

					n++;
				}
				//reset when find empty and skipped enough
				if(grid[y][x] == 0 && n > skip) n = 0;
				else if(grid[y][x] > 0) n++;
			}
		}
	}


	highlight(grid, lowerBound, upperBound){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				if(val >= lowerBound && val <= upperBound){
					grid[y][x] = 1;
				}
			}
		}
	}


	thinSuccessiveOnes(grid, range = 100, lookFor = 1){
		if(range == 0 ) return;
		let count = 0;
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				count++;
				let val = grid[y][x];
				if(val == lookFor){
					if(count < range) grid[y][x] = 0;
					count = 0;
				}
			}
		}
	}



	rareFromMany(grid, lookFor = 2, minPerRow = 3, countThresh = 10, thin = false){
		if(countThresh == 0) return;
		let tally = 0;
		let points = [];

		for (var y = 0; y < grid.length; y++) {
			let rowCount = 0;

			for (var x = 0; x < grid[y].length; x++) {
				//for a row that meets the tally,
				//pick random of the lookFors
				if(grid[y][x] == lookFor){
					rowCount++;
					if(rowCount >= minPerRow){
						tally += rowCount;
						rowCount = 0;
					}
					if(tally >= countThresh){
						tally = 0;
						rowCount = 0;
						points.push({x: x, y: y});
					} else {
						if(thin) grid[y][x] = 0;
					}
				} 
			}

			if(rowCount == 0 && tally > 0) tally--;
		}

		return points;
	}



	keepIsolatedPoints(grid, lookFor, rowSkipsAfter = 1, neighborDistance = 1){
		let neighborRowSkip = 0;
		for (var y = 0; y < grid.length; y++) {
			if(neighborRowSkip > 0){
				neighborRowSkip--;
				//zero all lookFors this row
				for (var x = 0; x < grid[y].length; x++) {
					if(grid[y][x] == lookFor) grid[y][x] = 0;
				}
				continue;
			}
			for (var x = 0; x < grid[y].length; x++) {
				let val = grid[y][x];
				if(val == lookFor){
					neighborRowSkip = rowSkipsAfter;

					if(x < neighborDistance || x > (grid[y].length - neighborDistance)){
						grid[y][x] = 0;
						continue;
					}

					let notAlone = false;
					for(let i=neighborDistance;i>0;i--){
						if(grid[y][x-i] == lookFor){
							grid[y][x-i] = 0;
							notAlone = true;
						}
						if(grid[y][x+i] == lookFor){
							grid[y][x+i] = 0;
							notAlone = true;
						}
					}

					if(notAlone){
						grid[y][x] = 0;
					}
				}
			}

		}
	}



	countNonZero(grid){
		let count = 0;
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(grid[y][x] > 0) count++;
			}
		}
		return count;
	}




	pruneValFromMargins(grid, vals = [1, 2,3], top = 6, lr = 2, bot = 4){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				if(!vals.includes(grid[y][x])) continue;

				if(y <= top || y >= (grid.length - bot - 1) || x <= lr || x >= (grid[y].length - lr - 1)){
					grid[y][x] = 0;
				}
			}
		}
	}





	visualize(grid, canvas, colorMap = [{r:0, g:0, b:255}, {r:255, g:255, b:255}, {r:255, g:0, b:0}, {r:0, g:255, b:0}, {r: 0, g: 0, b: 0}]){
		canvas.width = this.width;
		canvas.height = this.height;
		var ctx = canvas.getContext('2d');
		var image = ctx.createImageData(canvas.width, canvas.height);
		var data = image.data;


		for(let y=0; y<grid.length; y++){
			for(let x=0;x<grid[y].length; x++){
				//track last x's
				let value = grid[y][x];

				this.counts[value]++;

				let bit8 = Math.floor(value * 255);
				let color = [bit8, bit8, bit8];


				//scale for rgb
				//value *= 255;

				let cell = (x + y * this.width) * 4; //this syncs the "scanning" of the image data as a series of columns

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
				//data[cell] += Math.max(0, (25 - value) * 8);
				data[cell + 3] = 255; // alpha.
			}
		}

		ctx.putImageData(image, 0, 0);

	}



	checkEmptySquare(grid, x, y, size = 5){
		for(let dy = -size; dy < size + 1; dy++){
			for(let dx = -size; dx < size + 1; dx++){
				let nuy = y + dy;
				let nux = x + dx;
				if(typeof grid[nuy] == "undefined") return false;
				if(typeof grid[nuy][nux] == "undefined") return false;
				if(grid[nuy][nux] > 0) return false;
				if(this.secondClearingGrid && this.secondClearingGrid[nuy][nux] > 0) return false;
			}
		}
		return true;
	}



	changeValNearVal(grid, val = 9, thresh, size = 1){
		for (var y = 0; y < grid.length; y++) {
			for (var x = 0; x < grid[y].length; x++) {
				let testval = grid[y][x];

				if(testval >= val){
					for(let dy = -size; dy < size + 1; dy++){
						if(dy == 0) continue; //skip original!
						for(let dx = -size; dx < size + 1; dx++){
							if(dx == 0) continue;
							let nuy = y + dy;
							let nux = x + dx;
							if(grid[nuy] && grid[nuy][nux] && grid[nuy][nux] > thresh) grid[nuy][nux] = thresh;
						}
					}
				}
			}
		}
	}





	visualizePoints(points, canvas, size = 2, color = 0xff0000){
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = color;

		for(let p of points){
			ctx.fillRect(p.x, p.y, size, size);
		}
	}


	visualizeBinaryGrid(grid, canvas, size = 2, color = "#00ff00"){
		const ctx = canvas.getContext("2d");
		ctx.fillStyle = color;

		for(let y=0; y<grid.length; y++){
			for(let x=0;x<grid[y].length; x++){
				if(grid[y][x]== 1){
					ctx.fillRect(x, y, size, size);
				}
			}
		}
	}

}






