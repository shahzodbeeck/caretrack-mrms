import React, {useCallback} from 'react';
import {useSelector} from "react-redux";
import {NavLink, useNavigate} from "react-router";
import classNames from "classnames";

import {getUserId, getUserName, getUserRole, getUserSurname} from "entities/user";
import {menuConfig, MenuItem} from "../config/menuConfig";

import cls from "./menuBar.module.sass";

const GROUPS: { key: MenuItem["group"]; label: string }[] = [
    {key: "main", label: "Main"},
    {key: "manage", label: "Manage"},
    {key: "ops", label: "Operations"},
];

export const MenuBar = () => {
    const userRole = useSelector(getUserRole);
    const userName = useSelector(getUserName);
    const userSurname = useSelector(getUserSurname);
    const userId = useSelector(getUserId);
    const navigate = useNavigate();

    const initials = `${(userName || "")[0] ?? ""}${(userSurname || "")[0] ?? ""}`.toUpperCase() || "U";

    const renderGroup = useCallback((group: MenuItem["group"]) => {
        const items = menuConfig.filter(i => i.group === group && userRole && i.roles.includes(userRole));
        if (!items.length) return null;
        const groupLabel = GROUPS.find(g => g.key === group)?.label;
        return (
            <div className={cls.group} key={group}>
                <span className={cls.group__label}>{groupLabel}</span>
                <nav className={cls.group__items}>
                    {items.map(item => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className={({isActive}) =>
                                classNames(cls.item, {[cls.item_active]: isActive})}
                        >
                            <i className={classNames(item.icon, cls.item__icon)}/>
                            <span className={cls.item__label}>{item.label}</span>
                        </NavLink>
                    ))}
                </nav>
            </div>
        );
    }, [userRole]);

    return (
        <aside className={cls.menu}>
            <div className={cls.menu__brand}>
                <span className={cls.menu__mark}><i className="fa-solid fa-heart-pulse"/></span>
                <span className={cls.menu__wordmark}>CareTrack</span>
            </div>

            <div className={cls.menu__nav}>
                {GROUPS.map(g => renderGroup(g.key))}
            </div>

            <div className={cls.menu__footer}>
                <button
                    type="button"
                    className={cls.menu__user}
                    onClick={() => navigate(`/platform/staff/profile/${userId}`, {replace: true})}
                >
                    <span className={cls.menu__avatar}>{initials}</span>
                    <span className={cls.menu__userInfo}>
                        <span className={cls.menu__userName}>{userName} {userSurname}</span>
                        <span className={cls.menu__userRole}>{userRole}</span>
                    </span>
                </button>
                <NavLink
                    to={"/login"}
                    className={cls.menu__exit}
                    onClick={() => {
                        localStorage.clear();
                        sessionStorage.clear();
                    }}
                    title="Sign out"
                >
                    <i className="fa-solid fa-arrow-right-from-bracket"/>
                </NavLink>
            </div>
        </aside>
    );
};
