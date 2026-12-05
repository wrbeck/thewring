class Helpers {

	static setDefaults(config, defaultConfig){

		for (let [key, value] of Object.entries(defaultConfig)) {
			if(typeof config[key] == "undefined"){
				config[key] = value;
			}
		}	
	}

	static scalePoints(pointsIn, scalex = .5, scaley = 0){
		let points = [];
		if(scaley == 0) scaley = scalex;

		if(typeof pointsIn == "string"){
			points = pointsIn.split(" ");
			for(let i=0; i<points.length; i++){
				points[i] = parseFloat(points[i]);
				//y's are everyother
				if(i % 2){
					points[i] *= scaley;
				} else points[i] *= scalex;
			}
		}

		points = points.join(" ");

		return points;
	}


	static fixRotation(rad){
		//fix over rotation of ship's rot representation
		var rraw = rad % (Math.PI * 2);
		if(rraw > Math.PI) rraw -= 2 * Math.PI;
		else if(rraw < -Math.PI) rraw += 2 * Math.PI;
		//now rraw is +- PI
		return rraw;
	}


	static topLeftCorner(points){
		let leftmost = 9999999;
		let topmost = 9999999;

		//find top left most point
		for(let i=0;i<points.length;i++){
			if(points[i].x < leftmost){
				leftmost = points[i].x;
			}

			if(points[i].y < topmost){
				topmost = points[i].y;
			}
		}

		return {x: leftmost, y: topmost}
	}


	static movePoints(points, dx, dy){
		for(let i=0;i<points.length;i++){
			points[i].x += dx;
			points[i].y += dy;
		}
	}



	static copyPoints(points){
		let newpoints = [];
		for(let i=0;i<points.length;i++){
			newpoints.push({x: points[i].x, y: points[i].y});
		}
		return newpoints;
	}


	static flipPoints(points){
		for(let i=0;i<points.length;i++){
			points[i].x *= -1;
		}

		return points;
	}


	static easeInBack(x){
		const c1 = 1.70158;
		const c3 = c1 + 1;
		return c3 * x * x * x - c1 * x * x;
	}


	static easeOutCubic(x) {
		return 1 - Math.pow(1 - x, 3);
	}

	static sinHalf(t){
		return Math.sin(t * Math.PI);
	}

	static bellCurve(t){
		return (Math.sin(t * 6.283185307179586 - 1.5707963267948966) + 1) * .5;
	}

	/* assumes wrapped radian angles
	*/
	static triangle(rad){
		const PIhalf = 1.5707963267948966;
		const PIhalfInv = 1/PIhalf;

		if(rad <= -PIhalf) return - PIhalfInv * (Math.PI + rad);
		else if(rad > -PIhalf && rad < PIhalf) return PIhalfInv * rad;
		else if(rad >= PIhalf) return PIhalfInv * (Math.PI - rad);
	}

}