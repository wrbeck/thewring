class Traits {


	/* Collisions:

		things are checked to see if they collid if they are in Cams collions set, via Cam.addCollidable()
		If the collidables.collidesWidth bits match the collisionGroup of another object, it hit it

	*/

	static canCollide(obj, collidesWidth = 0, group = 0){
		obj.camScale = 1;
		obj.canCollide = true;
		obj.camScaleThreshold = .03;
		obj.collidesWith = collidesWidth;
		obj.collisionGroup = group;
		obj.collisionTimouts = {}
		obj.collisionTimouts[COLLISIONS_LAND] = 0;
		obj.collisionTimouts[COLLISIONS_SHIPS] = 0;
		obj.collisionTimouts[COLLISIONS_WEAPONS] = 0;

		//check it has necs props
		if(!obj.body){
			console.log("!!!! object doesn't not have a body.");
			console.log(obj);
		}

		if(!obj.collidedWith) obj.collidedWith = function(collidedBody, vector = null){
			console.log("Collision!");
		}

		if(collidesWidth > 0){
			if(!obj.props) obj.props = {}
			if(!obj.props.hitEdges){
				obj.props.hitEdges = [{x:0,y:0}]
				console.log("Adding point-like hitEdge to obj");
			}
		}

		return obj;
	}


	static hasWake(obj, scene){
		let wake = new Fluids(scene, scene.Cam, obj, {
			centerOff: 0, alt: -60, fov: .01, radius: .05, altWidth: 10, count: 100, scale: 1.5, frames: ['modern (wake)', 'modern (wake2)'], name: 'playerWake', fixedAlt: false,
			pace: 100, lifespan: 250
		})
		wake.preload();
		obj.updateObjects.push(wake);
	}



	static hasAnchor(obj, scene){
		obj.anchor = new Anchor(scene, obj);
		obj.updateObjects.push(obj.anchor);
	}
}