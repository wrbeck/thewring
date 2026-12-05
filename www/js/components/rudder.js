
class Rudder extends Component {


	updateVisuals(c){
			if(this.parent.rudderDest > 0){
				this.body.flipX = false;
				this.body.setOrigin(this.vis.origin.x, this.vis.origin.y);
			} else{
				this.body.flipX = true;
				this.body.setOrigin(1 - this.vis.origin.x, this.vis.origin.y);
			}

		let turnScaling = c.dir * Math.pow(Math.abs(this.parent.rudderDest / this.parent.props.maxRudder), .5);

		this.body.setDepth(c.depth + this.vis.depth * c.dir);
		this.body.rotation = c.rot;
		let scale = c.scale * c.parentScale;
		this.body.setScale(scale * turnScaling, scale);
		let partShift = this.vis.shift * c.scale;
		this.body.setPosition(c.screenX + c.shift * partShift * c.flip + c.flipScale * this.vis[c.mode].offsets.x, c.screenY + c.scale * this.vis[c.mode].offsets.y);
	}

}

