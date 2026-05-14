"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventSearchContext = exports.AvailabilityFilterStrategy = exports.DateFilterStrategy = exports.EventTypeFilterStrategy = exports.CategoryFilterStrategy = exports.DepartmentFilterStrategy = exports.TitleFilterStrategy = void 0;
class TitleFilterStrategy {
    apply(where, value) {
        return { ...where, title: { contains: value, mode: 'insensitive' } };
    }
}
exports.TitleFilterStrategy = TitleFilterStrategy;
class DepartmentFilterStrategy {
    apply(where, value) {
        return { ...where, department: { contains: value, mode: 'insensitive' } };
    }
}
exports.DepartmentFilterStrategy = DepartmentFilterStrategy;
class CategoryFilterStrategy {
    apply(where, value) {
        return { ...where, category: value };
    }
}
exports.CategoryFilterStrategy = CategoryFilterStrategy;
class EventTypeFilterStrategy {
    apply(where, value) {
        return { ...where, type: value };
    }
}
exports.EventTypeFilterStrategy = EventTypeFilterStrategy;
class DateFilterStrategy {
    apply(where, value) {
        const date = new Date(value);
        const nextDay = new Date(date);
        nextDay.setDate(nextDay.getDate() + 1);
        return { ...where, date: { gte: date, lt: nextDay } };
    }
}
exports.DateFilterStrategy = DateFilterStrategy;
class AvailabilityFilterStrategy {
    apply(where, _value) {
        return { ...where, seatsLeft: { gt: 0 } };
    }
}
exports.AvailabilityFilterStrategy = AvailabilityFilterStrategy;
class EventSearchContext {
    strategies = [];
    addStrategy(strategy, value) {
        this.strategies.push({ strategy, value });
        return this;
    }
    buildQuery(base = {}) {
        return this.strategies.reduce((where, { strategy, value }) => strategy.apply(where, value), base);
    }
}
exports.EventSearchContext = EventSearchContext;
//# sourceMappingURL=filter.strategy.js.map