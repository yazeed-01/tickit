"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventFactoryResolver = exports.SportsActivityFactory = exports.ClubSocialFactory = exports.SeminarFactory = exports.WorkshopFactory = exports.AbstractEventFactory = void 0;
const client_1 = require("@prisma/client");
class AbstractEventFactory {
    create(data) {
        this.validateSpecificFields(data);
        return { ...data, type: this.getType() };
    }
}
exports.AbstractEventFactory = AbstractEventFactory;
class WorkshopFactory extends AbstractEventFactory {
    getType() { return client_1.EventType.WORKSHOP; }
    validateSpecificFields(_data) {
    }
}
exports.WorkshopFactory = WorkshopFactory;
class SeminarFactory extends AbstractEventFactory {
    getType() { return client_1.EventType.SEMINAR; }
    validateSpecificFields(_data) {
    }
}
exports.SeminarFactory = SeminarFactory;
class ClubSocialFactory extends AbstractEventFactory {
    getType() { return client_1.EventType.CLUB_SOCIAL; }
    validateSpecificFields(_data) {
    }
}
exports.ClubSocialFactory = ClubSocialFactory;
class SportsActivityFactory extends AbstractEventFactory {
    getType() { return client_1.EventType.SPORTS_ACTIVITY; }
    validateSpecificFields(_data) {
    }
}
exports.SportsActivityFactory = SportsActivityFactory;
class EventFactoryResolver {
    factories;
    constructor() {
        this.factories = new Map([
            [client_1.EventType.WORKSHOP, new WorkshopFactory()],
            [client_1.EventType.SEMINAR, new SeminarFactory()],
            [client_1.EventType.CLUB_SOCIAL, new ClubSocialFactory()],
            [client_1.EventType.SPORTS_ACTIVITY, new SportsActivityFactory()],
        ]);
    }
    resolve(type) {
        const factory = this.factories.get(type);
        if (!factory)
            throw new Error(`No factory found for event type: ${type}`);
        return factory;
    }
}
exports.EventFactoryResolver = EventFactoryResolver;
//# sourceMappingURL=event.factory.js.map