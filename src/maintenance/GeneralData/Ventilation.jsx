import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const Ventilation = () => {
  const config = {
    tableName: 'Ventilation',
    title: 'Ventilation',
    singularTitle: '',
    codePrefix: 'VENT',
    codeField: 'VentilationCode',
    nameField: 'Ventilation',
    placeholder: 'Enter Ventilation'
  };

  return <GeneralDataUtils config={config} />;
};

export default Ventilation;