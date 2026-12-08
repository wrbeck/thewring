




class Chain {

	constructor(segments = 20){
		this.segCnt = segments;
		this.interVecDist = 5;
//		this.maxVecDist = 5;
		this.elasticity = 0;
		this.hardLimitLen = true;

		this.workingV = new Phaser.Math.Vector2();

		this.vecs = [];
		for(let i=0;i<this.segCnt;i++){
			let v = new Phaser.Math.Vector2(i, 0);
			this.vecs.push(v);
		}
	}

	setAll(x, y){
		for(let i=0;i<this.vecs.length; i++){
			this.vecs[i].x = x;
			this.vecs[i].y = y;
		}
	}

	spread(angle, dist){
		let dx = Math.cos(angle) * dist;
		let dy = Math.sin(angle) * dist;
		for(let i=1;i<this.vecs.length; i++){
			this.vecs[i].x += dx * i;
			this.vecs[i].y += dy * i;
		}
	}

	applyForceToSeg(segIndex, vector){
		this.vecs[segIndex].add(vector);
		this.adjustVecs(segIndex);
	}


	adjustVecs(segIndex, dtfac = 1){
		//ripple constraints out from this seg
		let currentVec = this.vecs[segIndex];
		for(let i = segIndex + 1; i<this.vecs.length; i++){
			this.constrain(currentVec, this.vecs[i], this.interVecDist);
			currentVec = this.vecs[i];
		}		
		currentVec = this.vecs[segIndex];
		for(let i= segIndex -1; i> -1; i--){
			this.constrain(currentVec, this.vecs[i], this.interVecDist, dtfac);
			currentVec = this.vecs[i];
		}
	}


	constrain(fixed, moving, dist, dtfac = 1){
		this.workingV.copy(moving);
		this.workingV.subtract(fixed);

		//now wV is vec to next link
		let len = this.workingV.length();
		if(this.hardLimitLen && len > dist) len = dist;
		else {
			return;
			len += (dist - len) * this.elasticity * dtfac;
		}
		this.workingV.setLength(len);
		moving.copy(fixed);
		moving.add(this.workingV);
	}


}