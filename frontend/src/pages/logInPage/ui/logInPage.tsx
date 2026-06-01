import React from 'react';
import {useForm, SubmitHandler} from "react-hook-form";

import {Form} from "shared/ui/form";
import {Input} from "shared/ui/input";
import {Button} from "shared/ui/button";

import cls from "./logInPage.module.sass";
import {loginThunk} from "../model/thunk/loginThunk";
import {loginReducer} from "../model/slice/loginSlice";
import {useAppDispatch} from "shared/lib/hooks/useAppDispatch/useAppDispatch";
import {DynamicModuleLoader, ReducersList} from "shared/lib/components/DynamicModuleLoader/DynamicModuleLoader";
import {useNavigate} from "react-router";


interface ILogData {
    username: string,
    password: string
}


const initialReducers: ReducersList = {
    loginForm: loginReducer,
};

export const LogInPage = () => {

    const {register, handleSubmit} = useForm<ILogData>()
    const dispatch = useAppDispatch();
    const navigate = useNavigate()

    const onSubmit: SubmitHandler<ILogData> = (data) => {
        dispatch(loginThunk(data))
            .then(res => res.meta.requestStatus === "fulfilled" ? navigate("/platform") : null)
    }

    return (
        <DynamicModuleLoader reducers={initialReducers} removeAfterUnmount={false}>
            <div className={cls.auth}>
                <aside className={cls.auth__brand}>
                    <div className={cls.auth__brandTop}>
                        <span className={cls.auth__mark}><i className="fa-solid fa-heart-pulse"/></span>
                        <span className={cls.auth__wordmark}>CareTrack</span>
                    </div>
                    <div className={cls.auth__brandBody}>
                        <h2 className={cls.auth__brandTitle}>Medical Record Management</h2>
                        <p className={cls.auth__brandText}>
                            Doctors, patients, and diagnoses in one place. Built for the clinic floor,
                            not the filing cabinet.
                        </p>
                    </div>
                    <div className={cls.auth__brandFoot}>CareTrack Clinic · MRMS</div>
                </aside>

                <main className={cls.auth__panel}>
                    <div className={cls.auth__form}>
                        <h1 className={cls.auth__title}>Sign in</h1>
                        <p className={cls.auth__sub}>Enter your credentials to access the dashboard.</p>

                        <Form extraClass={cls.auth__formInner} onSubmit={handleSubmit(onSubmit)}>
                            <Input
                                title={"Username"}
                                placeholder={"Enter your username"}
                                register={register}
                                name={"username"}
                                autoComplete={"username"}
                            />
                            <Input
                                type={"password"}
                                title={"Password"}
                                placeholder={"Enter your password"}
                                register={register}
                                name={"password"}
                                autoComplete={"current-password"}
                            />
                            <Button extraClass={cls.auth__btn}>Sign in</Button>
                        </Form>

                        <div className={cls.auth__hint}>
                            <span><b>Admin</b> admin / admin123</span>
                            <span><b>Clinician</b> clinician / clinician123</span>
                        </div>
                    </div>
                </main>
            </div>
        </DynamicModuleLoader>
    );
}
